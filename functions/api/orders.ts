import { products } from '../../src/data/products'
import { getEmailProvider, parseRecipients } from '../lib/email'
import { clientIp, rateLimited } from '../lib/rate-limit'
import { verifyTurnstile } from '../lib/turnstile'
import { email as validEmail, phone as validPhone, quantity as validQuantity, reference as makeReference, text as validText } from '../lib/validate'
import { fail, json, type Context } from '../lib/types'

const productPrices = new Map(products.map((product) => [product.id, product.price]))
const productNames = new Map(products.map((product) => [product.id, product.name]))

interface ItemLine {
  productId: string
  quantity: number
  size?: string
}

function parseItems(value: unknown): ItemLine[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > 40) return null
  const items: ItemLine[] = []
  for (const raw of value) {
    if (!raw || typeof raw !== 'object') return null
    const entry = raw as Record<string, unknown>
    const productId = validText(entry.productId, 100)
    const quantity = validQuantity(entry.quantity)
    const size = validText(entry.size, 60)
    if (!productId || quantity === null) return null
    items.push({ productId, quantity, ...(size ? { size } : {}) })
  }
  return items
}

interface PaymentVerification {
  paid: boolean
  amount: number | null
  currency: string | null
}

async function verifyPayment(paymentReference: string, secret?: string): Promise<PaymentVerification> {
  if (!secret) return { paid: false, amount: null, currency: null }
  try {
    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(paymentReference)}`,
      { headers: { Authorization: `Bearer ${secret}` } },
    )
    if (!response.ok) return { paid: false, amount: null, currency: null }
    const result = (await response.json()) as {
      status?: boolean
      data?: { status?: string; amount?: number; currency?: string }
    }
    return {
      paid: result.status === true && result.data?.status === 'success',
      amount: result.data?.amount ?? null,
      currency: result.data?.currency ?? null,
    }
  } catch {
    return { paid: false, amount: null, currency: null }
  }
}

export const onRequestPost = async ({ request, env }: Context): Promise<Response> => {
  if (rateLimited(clientIp(request), 10)) {
    return fail('Too many requests. Please try again shortly.', 429)
  }

  const raw = await request.text()
  if (raw.length > 20_000) return fail('Request too large.', 413)

  let body: Record<string, unknown>
  try {
    body = JSON.parse(raw) as Record<string, unknown>
  } catch {
    return fail('Invalid request.')
  }

  if (typeof body.company_website === 'string' && body.company_website.trim() !== '') {
    return json({ ok: true, reference: null })
  }

  const token = (body.cfTurnstile as string) ?? (body['cf-turnstile-response'] as string)
  if (!(await verifyTurnstile(token, env.TURNSTILE_SECRET_KEY, clientIp(request)))) {
    return fail('Verification failed. Please reload the page and try again.', 403)
  }

  const type = body.type
  if (type === 'rice-quote') {
    return fail('Rice quote requests must be sent to POST /api/rice/quotes.')
  }
  if (type !== 'bakery-order') {
    return fail('Unknown request type.')
  }

  const slug = validText(body.business, 80)
  if (!slug) return fail('Business is required.')
  if (slug !== 'big-dad-bakery-warri') {
    return fail('Business is not accepted by this endpoint.')
  }

  const customerName = validText(
    type === 'bakery-order' ? body.customerName : body.contactName,
    120,
  )
  const customerPhone = validPhone(body.phone)
  const customerEmail = validEmail(body.email)
  const region = validText(body.region, 80)
  if (!customerName || !customerPhone) return fail('Name and phone number are required.')

  let prefix = 'GEZ'
  let subject = 'New enquiry'
  let notification = ''
  let confirmedPaid = false
  let orderItems: ItemLine[] = []

  if (type === 'bakery-order') {
    const orderDate = validText(body.date, 20)
    const lagosToday = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Lagos',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date())
    if (!orderDate || !/^\d{4}-\d{2}-\d{2}$/.test(orderDate) || orderDate < lagosToday) {
      return fail('A valid preferred date from today onwards is required.')
    }
    const items = parseItems(body.items)
    if (!items) return fail('Order items are invalid.')
    orderItems = items
    prefix = 'BDW'
    const paid = body.paid === true
    const paymentReference = validText(body.paymentReference, 100)
    const knownPrices = items.every((item) => productPrices.has(item.productId))
    const expectedAmount = items.reduce(
      (total, item) => total + (productPrices.get(item.productId) ?? 0) * item.quantity,
      0,
    )
    const payment = paid && paymentReference
      ? await verifyPayment(paymentReference, env.PAYSTACK_SECRET_KEY)
      : null
    confirmedPaid = Boolean(
      payment?.paid &&
      knownPrices &&
      expectedAmount > 0 &&
      payment.amount === expectedAmount * 100 &&
      payment.currency === 'NGN',
    )
    subject = confirmedPaid ? 'Paid bakery order received' : 'Bakery order received'
    notification = [
      `Reference: {ref}`,
      `Client reference: ${validText(body.reference, 40) ?? 'Not provided'}`,
      `Business: ${slug}`,
      `Name: ${customerName}`,
      `Phone: ${customerPhone}`,
      customerEmail ? `Email: ${customerEmail}` : null,
      `Slot: ${validText(body.slot, 120) ?? 'Not provided'}`,
      `Region: ${validText(body.region, 80) ?? 'Not provided'}`,
      `Fulfilment: ${validText(body.fulfilment, 80) ?? 'Not provided'}`,
      `Wholesale: ${body.wholesale === true ? 'Yes' : 'No'}`,
      `Payment: ${
        confirmedPaid
          ? `Verified (${paymentReference})`
          : paid
            ? 'Not verified'
            : 'Awaiting confirmation'
      }`,
      `Expected amount: ${expectedAmount > 0 ? `NGN ${expectedAmount}` : 'Price on request'}`,
      '',
      `Items: ${items
        .map((item) => {
          const name = products.find((product) => product.id === item.productId)?.name ?? item.productId
          const size = item.size ? ` (${item.size})` : ' (size to be confirmed)'
          return `${name}${size} x${item.quantity}`
        })
        .join(', ')}`,
    ]
      .filter((line): line is string => line !== null)
      .join('\n')
  }
  // Rice quotes are handled by POST /api/rice/quotes (isolated rice tables).

  const countResult = await env.DB.prepare(
    'SELECT COUNT(*) AS total FROM orders WHERE reference LIKE ?',
  )
    .bind(`${prefix}-${new Date().getFullYear()}-%`)
    .all()
  const total = Number((countResult.results?.[0] as { total?: number } | undefined)?.total ?? 0)
  const reference = makeReference(prefix, total + 1)
  const createdAt = new Date().toISOString()

  await env.DB.prepare(
    'INSERT INTO orders (reference, type, business, customer_name, phone, email, data, paid, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
  )
    .bind(
      reference,
      type,
      slug,
      customerName,
      customerPhone,
      customerEmail,
      JSON.stringify(body),
      confirmedPaid ? 1 : 0,
      createdAt,
    )
    .run()

  try {
    const statements = orderItems.map((item) =>
      env.DB.prepare(
        'INSERT INTO order_items (order_reference, product_id, product_name, size_label, quantity, unit_price_kobo, confirmed) VALUES (?, ?, ?, ?, ?, ?, ?)',
      ).bind(
        reference,
        item.productId,
        productNames.get(item.productId) ?? item.productId,
        item.size ?? 'Size to be confirmed',
        item.quantity,
        0,
        0,
      ),
    )
    statements.push(
      env.DB.prepare(
        'INSERT INTO order_admin (order_reference, status, note, updated_at) VALUES (?, ?, ?, ?)',
      ).bind(reference, 'new', null, createdAt),
    )
    await env.DB.batch(statements)
  } catch (error) {
    console.error('Could not initialise admin order records.', error)
  }

  // Bakery orders only ever notify the bakery inbox (or the group inbox when
  // BAKERY_NOTIFY_TO is unset) — never the rice address.
  const groupRecipients = parseRecipients(env.GROUP_NOTIFY_TO, env.NOTIFICATION_EMAIL)
  const bakeryRecipients = parseRecipients(env.BAKERY_NOTIFY_TO)
  if (bakeryRecipients.length === 0) {
    console.warn('BAKERY_NOTIFY_TO is not set; falling back to GROUP_NOTIFY_TO.')
  }
  const phRecipients =
    region === 'Port Harcourt' ? parseRecipients(env.BAKERY_PH_NOTIFY_TO) : []
  const recipients =
    phRecipients.length > 0
      ? phRecipients
      : bakeryRecipients.length > 0
        ? bakeryRecipients
        : groupRecipients

  let notified = false
  const provider = getEmailProvider(env.RESEND_API_KEY, env.EMAIL_FROM)
  if (!provider) {
    console.warn('RESEND_API_KEY is not set; order notification email skipped.')
  } else {
    if (!env.EMAIL_FROM) {
      console.warn('EMAIL_FROM is not set; order notification email skipped.')
    } else if (recipients.length === 0) {
      console.warn('No group notification recipients configured; order email skipped.')
    } else {
      try {
        await provider.send({
          to: recipients,
          replyTo: customerEmail ?? undefined,
          subject: `${subject} ${reference}`,
          text: notification.replace('{ref}', reference),
        })
        notified = true
      } catch {
        notified = false
      }
    }
  }

  return json({ ok: true, reference, notified, paid: confirmedPaid })
}

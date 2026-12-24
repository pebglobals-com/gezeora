import { getEmailProvider, parseRecipients } from '../../lib/email'
import { clientIp, rateLimited } from '../../lib/rate-limit'
import {
  RICE_BUSINESS_SLUG,
  RICE_ORDER_PREFIX,
  getRiceProduct,
  isUniqueError,
  nextRiceReference,
  riceFulfilmentSet,
  riceQuantity,
} from '../../lib/rice'
import { verifyTurnstile } from '../../lib/turnstile'
import { fail, json, type Context } from '../../lib/types'
import {
  email as validEmail,
  phone as validPhone,
  text as validText,
} from '../../lib/validate'

interface QuoteLineInput {
  productId: string | null
  quantity: number
  bagSizeLabel: string | null
}

function parseLines(value: unknown): QuoteLineInput[] | null {
  if (value === undefined || value === null) return []
  if (!Array.isArray(value) || value.length > 40) return null
  const lines: QuoteLineInput[] = []
  for (const raw of value) {
    if (!raw || typeof raw !== 'object') return null
    const entry = raw as Record<string, unknown>
    const productId =
      validText(entry.productId, 100) ?? validText(entry.productName, 120)
    const quantity = riceQuantity(entry.quantity)
    if (!productId || quantity === null) return null
    const bagSizeLabel =
      validText(entry.bagSizeLabel, 60) ??
      validText(entry.bagSize, 60) ??
      validText(entry.size, 60)
    lines.push({ productId, quantity, bagSizeLabel })
  }
  return lines
}

export const onRequestPost = async ({ request, env }: Context): Promise<Response> => {
  if (rateLimited(`rice-quotes:${clientIp(request)}`, 10)) {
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

  // Honeypot: silently accept so bots learn nothing. Nothing is stored.
  if (typeof body.company_website === 'string' && body.company_website.trim() !== '') {
    return json({ ok: true, reference: null })
  }

  const token = (body.cfTurnstile as string) ?? (body['cf-turnstile-response'] as string)
  if (!(await verifyTurnstile(token, env.TURNSTILE_SECRET_KEY, clientIp(request)))) {
    return fail('Verification failed. Please reload the page and try again.', 403)
  }

  const businessSlug = validText(body.business, 80)
  if (businessSlug !== null && businessSlug !== RICE_BUSINESS_SLUG) {
    return fail('This endpoint only accepts Rice Depot quote requests.')
  }

  const customerName = validText(body.contactName ?? body.customerName, 120)
  const customerPhone = validPhone(body.phone)
  const customerEmail = validEmail(body.email)
  if (body.email !== undefined && body.email !== '' && body.email !== null && !customerEmail) {
    return fail('Email address is invalid.')
  }
  if (!customerName || !customerPhone) {
    return fail('Name and phone number are required.')
  }

  const customerBusinessName = validText(body.businessName, 120)
  const fulfilmentRaw = validText(body.method ?? body.fulfilment, 40) ?? 'collection'
  if (!riceFulfilmentSet.has(fulfilmentRaw)) {
    return fail('Choose collection or delivery.')
  }
  const fulfilment = fulfilmentRaw
  const deliveryLocation = validText(body.deliveryLocation, 200)
  if (fulfilment === 'delivery' && !deliveryLocation) {
    return fail('Delivery location is required for delivery.')
  }

  const requirements = validText(body.requirements, 2000)
  const notes = validText(body.notes, 1000)
  const region = validText(body.region, 80)
  const storedNotes =
    [notes, region ? `Region: ${region}` : null].filter(Boolean).join('\n') || null
  const lines = parseLines(body.lines)
  if (lines === null) return fail('Quote items are invalid.')
  if (lines.length === 0 && !requirements) {
    return fail('Requirements are required.')
  }

  // Resolve catalogue snapshots (name / bag size / price). Unknown ids are
  // kept as unpriced custom lines named by the id, never trusted as prices.
  const resolvedLines: Array<{
    productId: string | null
    productName: string
    bagSizeLabel: string | null
    quantity: number
    unitPriceKobo: number | null
  }> = []
  for (const line of lines) {
    // parseLines guarantees a non-null productId for every pushed line.
    const product = await getRiceProduct(env.DB, line.productId!).catch(() => null)
    if (product && product.active === 1) {
      resolvedLines.push({
        productId: product.id,
        productName: product.name,
        bagSizeLabel: line.bagSizeLabel ?? product.bag_size_label,
        quantity: line.quantity,
        unitPriceKobo: product.price_kobo,
      })
    } else {
      resolvedLines.push({
        productId: product ? product.id : line.productId,
        productName: product ? product.name : line.productId!,
        bagSizeLabel: line.bagSizeLabel,
        quantity: line.quantity,
        unitPriceKobo: product?.price_kobo ?? null,
      })
    }
  }

  const pricedTotal = resolvedLines.reduce(
    (total, line) => total + (line.unitPriceKobo ?? 0) * line.quantity,
    0,
  )
  const totalKobo = resolvedLines.some((line) => line.unitPriceKobo !== null) ? pricedTotal : null

  const createdAt = new Date().toISOString()
  let reference: string | null = null
  // Server-side reference with retry on UNIQUE collision (never COUNT+1 alone).
  for (let attempt = 0; attempt < 8 && reference === null; attempt += 1) {
    const candidate = await nextRiceReference(env.DB, 'rice_orders', RICE_ORDER_PREFIX)
    try {
      await env.DB.prepare(
        `INSERT INTO rice_orders
           (reference, source, customer_business_name, customer_name, phone, email,
            fulfilment, delivery_location, requirements, notes, internal_note,
            payment_status, payment_method, amount_paid_kobo, status, total_kobo,
            created_at, updated_at)
         VALUES (?, 'website_quote', ?, ?, ?, ?, ?, ?, ?, ?, NULL,
                 'unpaid', NULL, NULL, 'new', ?, ?, ?)`,
      )
        .bind(
          candidate,
          customerBusinessName,
          customerName,
          customerPhone,
          customerEmail,
          fulfilment,
          fulfilment === 'delivery' ? deliveryLocation : null,
          requirements,
          storedNotes,
          totalKobo,
          createdAt,
          createdAt,
        )
        .run()
      reference = candidate
    } catch (error) {
      if (!isUniqueError(error)) throw error
    }
  }
  if (reference === null) {
    return fail('We could not save your quote request. Please try again shortly.', 500)
  }

  if (resolvedLines.length > 0) {
    try {
      await env.DB.batch(
        resolvedLines.map((line) =>
          env.DB.prepare(
            `INSERT INTO rice_order_items
               (order_reference, product_id, product_name, bag_size_label, quantity, unit_price_kobo, confirmed)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
          ).bind(
            reference,
            line.productId,
            line.productName,
            line.bagSizeLabel,
            line.quantity,
            line.unitPriceKobo,
            line.unitPriceKobo !== null ? 1 : 0,
          ),
        ),
      )
    } catch (error) {
      console.error('Could not save rice quote items.', error)
    }
  }

  // Rice quotes only ever notify the rice inbox (or the group inbox when
  // RICE_NOTIFY_TO is unset) — never the bakery address.
  const groupRecipients = parseRecipients(env.GROUP_NOTIFY_TO, env.NOTIFICATION_EMAIL)
  const riceRecipients = parseRecipients(env.RICE_NOTIFY_TO)
  if (riceRecipients.length === 0) {
    console.warn('RICE_NOTIFY_TO is not set; falling back to GROUP_NOTIFY_TO.')
  }
  const phRecipients =
    region === 'Port Harcourt' ? parseRecipients(env.RICE_PH_NOTIFY_TO) : []
  const recipients =
    phRecipients.length > 0
      ? phRecipients
      : riceRecipients.length > 0
        ? riceRecipients
        : groupRecipients

  let notified = false
  const provider = getEmailProvider(env.RESEND_API_KEY, env.EMAIL_FROM)
  if (!provider) {
    console.warn('RESEND_API_KEY is not set; rice quote notification email skipped.')
  } else {
    if (!env.EMAIL_FROM) {
      console.warn('EMAIL_FROM is not set; rice quote notification email skipped.')
    } else if (recipients.length === 0) {
      console.warn('No group notification recipients configured; rice quote email skipped.')
    } else {
      try {
        await provider.send({
          to: recipients,
          replyTo: customerEmail ?? undefined,
          subject: `Rice quote request received ${reference}`,
          text: [
            `Reference: ${reference}`,
            `Business: ${customerBusinessName ?? 'Not provided'}`,
            `Contact: ${customerName}`,
            `Phone: ${customerPhone}`,
            customerEmail ? `Email: ${customerEmail}` : null,
            `Fulfilment: ${fulfilment}`,
            region ? `Region: ${region}` : null,
            fulfilment === 'delivery' && deliveryLocation
              ? `Delivery location: ${deliveryLocation}`
              : null,
            '',
            `Requirements: ${requirements ?? 'See selected products'}`,
            resolvedLines.length > 0
              ? `Products: ${resolvedLines
                  .map(
                    (line) =>
                      `${line.productName}${line.bagSizeLabel ? ` (${line.bagSizeLabel})` : ''} x${line.quantity}`,
                  )
                  .join(', ')}`
              : null,
            notes ? `Notes: ${notes}` : null,
          ]
            .filter((line): line is string => line !== null)
            .join('\n'),
        })
        notified = true
      } catch {
        notified = false
      }
    }
  }

  return json({ ok: true, reference, notified })
}

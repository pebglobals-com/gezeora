import { requireRiceAdmin } from '../../../lib/admin'
import { clientIp, rateLimited } from '../../../lib/rate-limit'
import {
  RICE_ORDER_PREFIX,
  getRiceProduct,
  isUniqueError,
  nairaToKobo,
  nextRiceReference,
  parseRiceRange,
  riceFulfilmentSet,
  riceOrderStatusSet,
  ricePaymentMethodSet,
  ricePaymentStatusSet,
  riceQuantity,
  type RiceProductRow,
} from '../../../lib/rice'
import { fail, json, type Context } from '../../../lib/types'
import { email as validEmail, phone as validPhone, text as validText } from '../../../lib/validate'

interface RiceOrderRow {
  reference: string
  source: string
  customer_business_name: string | null
  customer_name: string
  phone: string
  email: string | null
  fulfilment: string | null
  delivery_location: string | null
  requirements: string | null
  notes: string | null
  internal_note: string | null
  payment_status: string
  payment_method: string | null
  amount_paid_kobo: number | null
  status: string
  total_kobo: number | null
  created_at: string
  updated_at: string
}

interface RiceItemRow {
  id: number
  order_reference: string
  product_id: string | null
  product_name: string
  bag_size_label: string | null
  quantity: number
  unit_price_kobo: number | null
  confirmed: number
}

function mapOrder(row: RiceOrderRow, items: RiceItemRow[]) {
  const lines = items.map((item) => ({
    id: `item:${item.id}`,
    productId: item.product_id,
    productName: item.product_name,
    bagSizeLabel: item.bag_size_label,
    quantity: item.quantity,
    unitPriceKobo: item.unit_price_kobo,
    confirmed: item.confirmed === 1,
    lineTotalKobo: item.unit_price_kobo === null ? null : item.unit_price_kobo * item.quantity,
  }))
  const totalKobo = lines.reduce((sum, line) => sum + (line.lineTotalKobo ?? 0), 0)
  return {
    reference: row.reference,
    source: row.source,
    customerBusinessName: row.customer_business_name,
    customerName: row.customer_name,
    phone: row.phone,
    email: row.email,
    fulfilment: row.fulfilment,
    deliveryLocation: row.delivery_location,
    requirements: row.requirements,
    notes: row.notes,
    internalNote: row.internal_note ?? '',
    paymentStatus: row.payment_status,
    paymentMethod: row.payment_method,
    amountPaidKobo: row.amount_paid_kobo,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lines,
    totalKobo: lines.some((line) => line.lineTotalKobo !== null) ? totalKobo : null,
    unpricedLines: lines.filter((line) => line.unitPriceKobo === null).length,
  }
}

const ORDER_COLUMNS = `reference, source, customer_business_name, customer_name, phone, email,
  fulfilment, delivery_location, requirements, notes, internal_note,
  payment_status, payment_method, amount_paid_kobo, status, total_kobo,
  created_at, updated_at`

export const onRequestGet = async ({ request, env }: Context): Promise<Response> => {
  if (rateLimited(`rice-admin:${clientIp(request)}`, 120)) {
    return fail('Too many requests. Please try again shortly.', 429)
  }
  const unauthorized = requireRiceAdmin(request, env)
  if (unauthorized) return unauthorized

  const url = new URL(request.url)
  const range = parseRiceRange(url.searchParams)
  if (!range) return fail('Choose a valid date range.')

  const status = url.searchParams.get('status')
  if (status !== null && status !== 'all' && !riceOrderStatusSet.has(status)) {
    return fail('Choose a valid order status.')
  }
  const query = (url.searchParams.get('q') ?? '').trim()
  if (query.length > 100) return fail('Search is too long.')

  const conditions: string[] = ['created_at >= ?', 'created_at < ?']
  const binds: unknown[] = [range.from, range.to]
  if (status !== null && status !== 'all') {
    conditions.push('status = ?')
    binds.push(status)
  }
  if (query) {
    const like = `%${query}%`
    conditions.push(
      `(reference LIKE ? OR customer_name LIKE ? OR customer_business_name LIKE ? OR phone LIKE ?
        OR EXISTS (SELECT 1 FROM rice_order_items i WHERE i.order_reference = rice_orders.reference AND i.product_name LIKE ?))`,
    )
    binds.push(like, like, like, like, like)
  }

  try {
    const result = await env.DB.prepare(
      `SELECT ${ORDER_COLUMNS} FROM rice_orders
       WHERE ${conditions.join(' AND ')}
       ORDER BY created_at DESC
       LIMIT 1000`,
    )
      .bind(...binds)
      .all<RiceOrderRow>()
    const rows = (result.results ?? []) as RiceOrderRow[]
    if (rows.length === 0) return json({ ok: true, orders: [], from: range.fromDate, to: range.toDate })

    const itemResult = await env.DB.prepare(
      `SELECT i.id, i.order_reference, i.product_id, i.product_name, i.bag_size_label,
              i.quantity, i.unit_price_kobo, i.confirmed
       FROM rice_order_items i
       JOIN rice_orders o ON o.reference = i.order_reference
       WHERE o.created_at >= ? AND o.created_at < ?
       ORDER BY i.id ASC`,
    )
      .bind(range.from, range.to)
      .all<RiceItemRow>()

    const byReference = new Map<string, RiceItemRow[]>()
    for (const item of (itemResult.results ?? []) as RiceItemRow[]) {
      const current = byReference.get(item.order_reference) ?? []
      current.push(item)
      byReference.set(item.order_reference, current)
    }

    const orders = rows.map((row) => mapOrder(row, byReference.get(row.reference) ?? []))
    return json({ ok: true, orders, from: range.fromDate, to: range.toDate })
  } catch (error) {
    console.error('Could not load rice orders.', error)
    return fail('Could not load rice orders. Apply db/migrations/002_rice_admin.sql first.', 500)
  }
}

interface ManualLine {
  productId: string | null
  productName: string
  bagSizeLabel: string | null
  quantity: number
  unitPriceKobo: number | null
}

export const onRequestPost = async ({ request, env }: Context): Promise<Response> => {
  if (rateLimited(`rice-admin:${clientIp(request)}`, 120)) {
    return fail('Too many requests. Please try again shortly.', 429)
  }
  const unauthorized = requireRiceAdmin(request, env)
  if (unauthorized) return unauthorized

  const raw = await request.text()
  if (raw.length > 30_000) return fail('Request too large.', 413)
  let body: Record<string, unknown>
  try {
    body = JSON.parse(raw) as Record<string, unknown>
  } catch {
    return fail('Invalid request.')
  }

  const customerName = validText(body.customerName, 120)
  const customerPhone = validPhone(body.phone)
  if (!customerName || !customerPhone) return fail('Name and phone number are required.')
  const customerEmail = validEmail(body.email)
  if (body.email !== undefined && body.email !== '' && body.email !== null && !customerEmail) {
    return fail('Email address is invalid.')
  }
  const customerBusinessName = validText(body.customerBusinessName, 120)
  const fulfilment = validText(body.fulfilment, 40) ?? 'collection'
  if (!riceFulfilmentSet.has(fulfilment)) return fail('Choose collection or delivery.')
  const deliveryLocation = validText(body.deliveryLocation, 200)
  if (fulfilment === 'delivery' && !deliveryLocation) {
    return fail('Delivery location is required for delivery.')
  }
  const requirements = validText(body.requirements, 2000)
  const notes = validText(body.notes, 1000)
  const internalNote = validText(body.internalNote, 500)

  const statusRaw = validText(body.status, 40) ?? 'new'
  if (!riceOrderStatusSet.has(statusRaw)) return fail('Choose a valid order status.')
  const paymentStatusRaw = validText(body.paymentStatus, 40) ?? 'unpaid'
  if (!ricePaymentStatusSet.has(paymentStatusRaw)) return fail('Choose a valid payment status.')
  let paymentMethod: string | null = null
  if (body.paymentMethod !== undefined && body.paymentMethod !== null && body.paymentMethod !== '') {
    const method = validText(body.paymentMethod, 40)
    if (!method || !ricePaymentMethodSet.has(method)) return fail('Choose a valid payment method.')
    paymentMethod = method
  }
  let amountPaidKobo: number | null = null
  if (body.amountPaidKobo !== undefined && body.amountPaidKobo !== null && body.amountPaidKobo !== '') {
    const amount = Number(body.amountPaidKobo)
    if (!Number.isInteger(amount) || amount < 0 || amount > 100_000_000_00) {
      return fail('Amount paid is invalid.')
    }
    amountPaidKobo = amount
  } else if (body.amountPaidNaira !== undefined && body.amountPaidNaira !== null && body.amountPaidNaira !== '') {
    amountPaidKobo = nairaToKobo(body.amountPaidNaira)
    if (amountPaidKobo === null) return fail('Amount paid is invalid.')
  }

  if (!Array.isArray(body.lines) || body.lines.length === 0 || body.lines.length > 40) {
    return fail('Manual orders need at least one item line.')
  }
  const lines: ManualLine[] = []
  for (const rawLine of body.lines) {
    if (!rawLine || typeof rawLine !== 'object') return fail('Order items are invalid.')
    const entry = rawLine as Record<string, unknown>
    const quantity = riceQuantity(entry.quantity)
    if (quantity === null) return fail('Order item quantities are invalid.')
    const productId = validText(entry.productId, 100)
    let product: RiceProductRow | null = null
    if (productId) product = await getRiceProduct(env.DB, productId).catch(() => null)
    const productName =
      validText(entry.productName, 120) ?? product?.name ?? productId
    if (!productName) return fail('Each item line needs a product name.')
    let unitPriceKobo: number | null
    if (entry.unitPriceNaira !== undefined && entry.unitPriceNaira !== '' && entry.unitPriceNaira !== null) {
      unitPriceKobo = nairaToKobo(entry.unitPriceNaira)
      if (unitPriceKobo === null) return fail('Item prices are invalid.')
    } else if (entry.unitPriceKobo !== undefined && entry.unitPriceKobo !== null && entry.unitPriceKobo !== '') {
      const kobo = Number(entry.unitPriceKobo)
      if (!Number.isInteger(kobo) || kobo < 0 || kobo > 10_000_000_000) return fail('Item prices are invalid.')
      unitPriceKobo = kobo === 0 ? null : kobo
    } else {
      unitPriceKobo = product?.price_kobo ?? null
    }
    lines.push({
      productId: product?.id ?? productId,
      productName,
      bagSizeLabel:
        validText(entry.bagSizeLabel, 60) ??
        validText(entry.bagSize, 60) ??
        validText(entry.size, 60) ??
        product?.bag_size_label ??
        null,
      quantity,
      unitPriceKobo,
    })
  }

  const totalKobo = lines.some((line) => line.unitPriceKobo !== null)
    ? lines.reduce((sum, line) => sum + (line.unitPriceKobo ?? 0) * line.quantity, 0)
    : null
  const createdAt = new Date().toISOString()

  let reference: string | null = null
  for (let attempt = 0; attempt < 8 && reference === null; attempt += 1) {
    const candidate = await nextRiceReference(env.DB, 'rice_orders', RICE_ORDER_PREFIX)
    try {
      await env.DB.prepare(
        `INSERT INTO rice_orders
           (reference, source, customer_business_name, customer_name, phone, email,
            fulfilment, delivery_location, requirements, notes, internal_note,
            payment_status, payment_method, amount_paid_kobo, status, total_kobo,
            created_at, updated_at)
         VALUES (?, 'manual', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
          notes,
          internalNote,
          paymentStatusRaw,
          paymentMethod,
          amountPaidKobo,
          statusRaw,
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
  if (reference === null) return fail('Could not save the manual order. Please try again.', 500)

  try {
    await env.DB.batch(
      lines.map((line) =>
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
    console.error('Could not save manual rice order items.', error)
    return fail('Order saved without items. Please check and re-enter the lines.', 500)
  }

  return json({ ok: true, reference }, 201)
}

interface PriceUpdate {
  itemId: number
  unitPriceKobo: number | null
}

export const onRequestPatch = async ({ request, env }: Context): Promise<Response> => {
  if (rateLimited(`rice-admin:${clientIp(request)}`, 120)) {
    return fail('Too many requests. Please try again shortly.', 429)
  }
  const unauthorized = requireRiceAdmin(request, env)
  if (unauthorized) return unauthorized

  const raw = await request.text()
  if (raw.length > 30_000) return fail('Request too large.', 413)
  let body: Record<string, unknown>
  try {
    body = JSON.parse(raw) as Record<string, unknown>
  } catch {
    return fail('Invalid request.')
  }

  const reference = validText(body.reference, 40)
  if (!reference) return fail('Order reference is required.')

  let status: string | undefined
  if (body.status !== undefined) {
    const value = validText(body.status, 40)
    if (!value || !riceOrderStatusSet.has(value)) return fail('Choose a valid order status.')
    status = value
  }
  let paymentStatus: string | undefined
  if (body.paymentStatus !== undefined) {
    const value = validText(body.paymentStatus, 40)
    if (!value || !ricePaymentStatusSet.has(value)) return fail('Choose a valid payment status.')
    paymentStatus = value
  }
  let paymentMethod: string | null | undefined
  if (body.paymentMethod !== undefined) {
    if (body.paymentMethod === null || body.paymentMethod === '') {
      paymentMethod = null
    } else {
      const value = validText(body.paymentMethod, 40)
      if (!value || !ricePaymentMethodSet.has(value)) return fail('Choose a valid payment method.')
      paymentMethod = value
    }
  }
  let amountPaidKobo: number | null | undefined
  if (body.amountPaidKobo !== undefined) {
    if (body.amountPaidKobo === null || body.amountPaidKobo === '') {
      amountPaidKobo = null
    } else {
      const amount = Number(body.amountPaidKobo)
      if (!Number.isInteger(amount) || amount < 0 || amount > 100_000_000_00) {
        return fail('Amount paid is invalid.')
      }
      amountPaidKobo = amount
    }
  }
  let internalNote: string | null | undefined
  if (body.internalNote !== undefined) {
    if (body.internalNote === null || body.internalNote === '') {
      internalNote = null
    } else {
      const value = validText(body.internalNote, 500)
      if (!value) return fail('Internal notes must be 500 characters or fewer.')
      internalNote = value
    }
  }

  const prices: PriceUpdate[] = []
  if (body.prices !== undefined) {
    if (!Array.isArray(body.prices) || body.prices.length > 200) {
      return fail('Price updates are invalid.')
    }
    for (const rawPrice of body.prices) {
      if (!rawPrice || typeof rawPrice !== 'object') return fail('Price updates are invalid.')
      const entry = rawPrice as Record<string, unknown>
      const lineId = validText(entry.lineId, 40)
      if (!lineId || !/^item:\d+$/.test(lineId)) return fail('Price updates are invalid.')
      let unitPriceKobo: number | null = null
      if (entry.unitPriceNaira !== null && entry.unitPriceNaira !== undefined && entry.unitPriceNaira !== '') {
        unitPriceKobo = nairaToKobo(entry.unitPriceNaira)
        if (unitPriceKobo === null) return fail('Price updates are invalid.')
      }
      prices.push({ itemId: Number(lineId.slice('item:'.length)), unitPriceKobo })
    }
  }

  try {
    const order = await env.DB.prepare(
      'SELECT reference, status, payment_status, payment_method, amount_paid_kobo, internal_note FROM rice_orders WHERE reference = ?',
    )
      .bind(reference)
      .first<{
        reference: string
        status: string
        payment_status: string
        payment_method: string | null
        amount_paid_kobo: number | null
        internal_note: string | null
      }>()
    if (!order) return fail('Rice order not found.', 404)

    const itemRows = await env.DB.prepare(
      'SELECT id, quantity, unit_price_kobo FROM rice_order_items WHERE order_reference = ?',
    )
      .bind(reference)
      .all<{ id: number; quantity: number; unit_price_kobo: number | null }>()
    const items = (itemRows.results ?? []) as Array<{ id: number; quantity: number; unit_price_kobo: number | null }>
    const priceById = new Map(prices.map((price) => [price.itemId, price.unitPriceKobo]))
    const totalKobo = items.some((item) => (priceById.has(item.id) ? priceById.get(item.id) !== null && priceById.get(item.id) !== undefined : item.unit_price_kobo !== null))
      ? items.reduce((sum, item) => {
          const price = priceById.has(item.id) ? priceById.get(item.id) ?? null : item.unit_price_kobo
          return sum + (price ?? 0) * item.quantity
        }, 0)
      : null

    const now = new Date().toISOString()
    const statements = [
      env.DB.prepare(
        `UPDATE rice_orders
         SET status = ?, payment_status = ?, payment_method = ?, amount_paid_kobo = ?,
             internal_note = ?, total_kobo = ?, updated_at = ?
         WHERE reference = ?`,
      ).bind(
        status ?? order.status,
        paymentStatus ?? order.payment_status,
        paymentMethod === undefined ? order.payment_method : paymentMethod,
        amountPaidKobo === undefined ? order.amount_paid_kobo : amountPaidKobo,
        internalNote === undefined ? order.internal_note : internalNote,
        totalKobo,
        now,
        reference,
      ),
    ]
    for (const price of prices) {
      statements.push(
        env.DB.prepare(
          'UPDATE rice_order_items SET unit_price_kobo = ?, confirmed = ? WHERE id = ? AND order_reference = ?',
        ).bind(price.unitPriceKobo, price.unitPriceKobo !== null ? 1 : 0, price.itemId, reference),
      )
    }
    await env.DB.batch(statements)
    return json({ ok: true })
  } catch (error) {
    console.error('Could not update rice order.', error)
    return fail('Could not save this rice order.', 500)
  }
}

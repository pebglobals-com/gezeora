import { businesses } from '../../../src/data/businesses'
import { products } from '../../../src/data/products'
import { riceProducts } from '../../../src/data/rice-products'
import { requireAdmin } from '../../lib/admin'
import { clientIp, rateLimited } from '../../lib/rate-limit'
import { fail, json, type Context } from '../../lib/types'
import { text as validText } from '../../lib/validate'

type AdminStatus = 'new' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled'

/** Bakery admin isolation: this endpoint only ever touches bakery rows. */
const BAKERY_BUSINESS = 'big-dad-bakery-warri'

const statuses = new Set<AdminStatus>([
  'new',
  'confirmed',
  'preparing',
  'ready',
  'completed',
  'cancelled',
])

interface OrderRow {
  reference: string
  type: string
  business: string
  customer_name: string
  phone: string
  email: string | null
  data: string
  paid: number
  created_at: string
}

interface ItemRow {
  id: number
  order_reference: string
  product_id: string
  product_name: string
  size_label: string
  quantity: number
  unit_price_kobo: number
  confirmed: number
}

interface AdminRow {
  order_reference: string
  status: string
  note: string | null
  updated_at: string
}

interface RawItem {
  productId?: unknown
  quantity?: unknown
  size?: unknown
}

interface RawOrderData {
  reference?: unknown
  items?: unknown
  lines?: unknown
  slot?: unknown
  wholesale?: unknown
  notes?: unknown
  requirements?: unknown
  method?: unknown
  deliveryLocation?: unknown
  businessName?: unknown
}

interface AdminLine {
  id: string
  productId: string
  productName: string
  sizeLabel: string
  quantity: number
  unitPriceKobo: number
  confirmed: boolean
  lineTotalKobo: number
}

interface AdminOrder {
  reference: string
  clientReference: string | null
  type: string
  business: string
  businessLabel: string
  customerName: string
  phone: string
  email: string | null
  paid: boolean
  createdAt: string
  status: AdminStatus
  note: string
  statusUpdatedAt: string | null
  slot: string | null
  wholesale: boolean | null
  notes: string | null
  requirements: string | null
  fulfilment: string | null
  deliveryLocation: string | null
  lines: AdminLine[]
  totalKobo: number
  unpricedLines: number
}

const businessNames = new Map(businesses.map((business) => [business.slug, business.shortName]))
const productNames = new Map([
  ...products.map((product): [string, string] => [product.id, product.name]),
  ...riceProducts.map((product): [string, string] => [product.id, product.name]),
])

function normalizeStatus(value: unknown): AdminStatus {
  return typeof value === 'string' && statuses.has(value as AdminStatus)
    ? (value as AdminStatus)
    : 'new'
}

function parseOrderData(value: string): RawOrderData {
  try {
    const parsed = JSON.parse(value) as unknown
    return parsed && typeof parsed === 'object' ? (parsed as RawOrderData) : {}
  } catch {
    return {}
  }
}

function textValue(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

function rawItems(data: RawOrderData): RawItem[] {
  const source = Array.isArray(data.items)
    ? data.items
    : Array.isArray(data.lines)
      ? data.lines
      : []
  return source.filter((item): item is RawItem => Boolean(item && typeof item === 'object'))
}

function legacyLines(data: RawOrderData, type: string): AdminLine[] {
  return rawItems(data).map((item, index) => {
    const productId = textValue(item.productId) ?? ''
    const quantity =
      typeof item.quantity === 'number' && Number.isInteger(item.quantity) && item.quantity > 0
        ? item.quantity
        : 1
    return {
      id: `legacy:${index}`,
      productId,
      productName: productNames.get(productId) ?? (productId || 'Item to be confirmed'),
      sizeLabel:
        textValue(item.size) ??
        (type === 'bakery-order' ? 'Size to be confirmed' : 'As requested'),
      quantity,
      unitPriceKobo: 0,
      confirmed: false,
      lineTotalKobo: 0,
    }
  })
}

function watBoundary(value: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const check = new Date(Date.UTC(year, month - 1, day))
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null
  }
  return new Date(Date.UTC(year, month - 1, day, -1)).toISOString()
}

function defaultMonthRange() {
  const watNow = new Date(Date.now() + 60 * 60 * 1000)
  const year = watNow.getUTCFullYear()
  const month = watNow.getUTCMonth()
  const from = `${year}-${String(month + 1).padStart(2, '0')}-01`
  const to = new Date(Date.UTC(year, month + 1, 1)).toISOString().slice(0, 10)
  return { from, to }
}

export const onRequestGet = async ({ request, env }: Context): Promise<Response> => {
  if (rateLimited(`admin:${clientIp(request)}`, 120)) {
    return fail('Too many requests. Please try again shortly.', 429)
  }

  const unauthorized = requireAdmin(request, env)
  if (unauthorized) return unauthorized

  const url = new URL(request.url)
  const fallback = defaultMonthRange()
  const fromDate = url.searchParams.get('from') ?? fallback.from
  const toDate = url.searchParams.get('to') ?? fallback.to
  const from = watBoundary(fromDate)
  const to = watBoundary(toDate)

  if (!from || !to || to <= from) {
    return fail('Choose a valid date range.')
  }

  try {
    const orderResult = await env.DB.prepare(
      `SELECT reference, type, business, customer_name, phone, email, data, paid, created_at
       FROM orders
       WHERE created_at >= ? AND created_at < ? AND business = ?
       ORDER BY created_at DESC
       LIMIT 1000`,
    )
      .bind(from, to, BAKERY_BUSINESS)
      .all<OrderRow>()

    const rows = (orderResult.results ?? []) as OrderRow[]
    if (rows.length === 0) return json({ ok: true, orders: [] })

    const [itemResult, adminResult] = await Promise.all([
      env.DB.prepare(
        `SELECT oi.id, oi.order_reference, oi.product_id, oi.product_name, oi.size_label,
                oi.quantity, oi.unit_price_kobo, oi.confirmed
         FROM order_items oi
         JOIN orders o ON o.reference = oi.order_reference
         WHERE o.created_at >= ? AND o.created_at < ? AND o.business = ?
         ORDER BY oi.id ASC`,
      )
        .bind(from, to, BAKERY_BUSINESS)
        .all<ItemRow>(),
      env.DB.prepare(
        `SELECT oa.order_reference, oa.status, oa.note, oa.updated_at
         FROM order_admin oa
         JOIN orders o ON o.reference = oa.order_reference
         WHERE o.created_at >= ? AND o.created_at < ? AND o.business = ?`,
      )
        .bind(from, to, BAKERY_BUSINESS)
        .all<AdminRow>(),
    ])

    const itemsByReference = new Map<string, ItemRow[]>()
    for (const item of (itemResult.results ?? []) as ItemRow[]) {
      const current = itemsByReference.get(item.order_reference) ?? []
      current.push(item)
      itemsByReference.set(item.order_reference, current)
    }

    const adminByReference = new Map(
      ((adminResult.results ?? []) as AdminRow[]).map((row) => [row.order_reference, row]),
    )

    const orders: AdminOrder[] = rows.map((row) => {
      const data = parseOrderData(row.data)
      const stored = itemsByReference.get(row.reference) ?? []
      const lines: AdminLine[] =
        stored.length > 0
          ? stored.map((item) => ({
              id: `item:${item.id}`,
              productId: item.product_id,
              productName: item.product_name,
              sizeLabel: item.size_label,
              quantity: item.quantity,
              unitPriceKobo: item.unit_price_kobo,
              confirmed: item.confirmed === 1,
              lineTotalKobo: item.unit_price_kobo * item.quantity,
            }))
          : legacyLines(data, row.type)

      const totalKobo = lines.reduce((total, line) => total + line.lineTotalKobo, 0)
      const admin = adminByReference.get(row.reference)

      return {
        reference: row.reference,
        clientReference: textValue(data.reference),
        type: row.type,
        business: row.business,
        businessLabel: businessNames.get(row.business) ?? row.business,
        customerName: row.customer_name,
        phone: row.phone,
        email: row.email,
        paid: row.paid === 1,
        createdAt: row.created_at,
        status: normalizeStatus(admin?.status),
        note: admin?.note ?? '',
        statusUpdatedAt: admin?.updated_at ?? null,
        slot: textValue(data.slot),
        wholesale:
          typeof data.wholesale === 'boolean'
            ? data.wholesale
            : row.type === 'rice-quote'
              ? null
              : false,
        notes: textValue(data.notes),
        requirements: textValue(data.requirements),
        fulfilment: textValue(data.method),
        deliveryLocation: textValue(data.deliveryLocation),
        lines,
        totalKobo,
        unpricedLines: lines.filter((line) => line.unitPriceKobo <= 0).length,
      }
    })

    return json({ ok: true, orders, from: fromDate, to: toDate })
  } catch (error) {
    console.error('Could not load admin orders.', error)
    return fail(
      'Could not load orders. Apply db/migrations/001_admin.sql to the D1 database first.',
      500,
    )
  }
}

export const onRequestPatch = async ({ request, env }: Context): Promise<Response> => {
  if (rateLimited(`admin:${clientIp(request)}`, 120)) {
    return fail('Too many requests. Please try again shortly.', 429)
  }

  const unauthorized = requireAdmin(request, env)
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

  const status =
    body.status === undefined ? undefined : normalizeStatus(body.status)
  if (body.status !== undefined && status === 'new' && body.status !== 'new') {
    return fail('Choose a valid order status.')
  }

  let note: string | null | undefined
  if (body.note !== undefined) {
    if (typeof body.note !== 'string' || body.note.trim().length > 500) {
      return fail('Order notes must be 500 characters or fewer.')
    }
    note = body.note.trim() || null
  }

  interface PriceUpdate {
    lineId: string
    unitPriceKobo: number
  }

  const prices: PriceUpdate[] = []
  if (body.prices !== undefined) {
    if (!Array.isArray(body.prices) || body.prices.length > 200) {
      return fail('Price updates are invalid.')
    }
    for (const rawPrice of body.prices) {
      if (!rawPrice || typeof rawPrice !== 'object') {
        return fail('Price updates are invalid.')
      }
      const entry = rawPrice as Record<string, unknown>
      const lineId = validText(entry.lineId, 40)
      const amount = Number(entry.unitPriceNaira)
      if (
        !lineId ||
        !/^(item|legacy):\d+$/.test(lineId) ||
        !Number.isFinite(amount) ||
        amount < 0 ||
        amount > 100_000_000
      ) {
        return fail('Price updates are invalid.')
      }
      prices.push({ lineId, unitPriceKobo: Math.round(amount * 100) })
    }
  }

  try {
    const order = await env.DB.prepare(
      'SELECT reference, type, data FROM orders WHERE reference = ? AND business = ?',
    )
      .bind(reference, BAKERY_BUSINESS)
      .first<Pick<OrderRow, 'reference' | 'type' | 'data'>>()

    if (!order) return fail('Order not found.', 404)

    const current = await env.DB.prepare(
      'SELECT order_reference, status, note, updated_at FROM order_admin WHERE order_reference = ?',
    )
      .bind(reference)
      .first<AdminRow>()

    const nextStatus = status ?? normalizeStatus(current?.status)
    const nextNote = note === undefined ? current?.note ?? null : note
    const now = new Date().toISOString()

    await env.DB.prepare(
      `INSERT INTO order_admin (order_reference, status, note, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(order_reference) DO UPDATE SET
         status = excluded.status,
         note = excluded.note,
         updated_at = excluded.updated_at`,
    )
      .bind(reference, nextStatus, nextNote, now)
      .run()

    const data = parseOrderData(order.data)
    const rawLines = rawItems(data)

    for (const price of prices) {
      const [kind, rawIndex] = price.lineId.split(':')
      if (kind === 'item') {
        const id = Number(rawIndex)
        if (!Number.isInteger(id) || id <= 0) continue
        await env.DB.prepare(
          'UPDATE order_items SET unit_price_kobo = ?, confirmed = ? WHERE id = ? AND order_reference = ?',
        )
          .bind(price.unitPriceKobo, price.unitPriceKobo > 0 ? 1 : 0, id, reference)
          .run()
        continue
      }

      const index = Number(rawIndex)
      const item = rawLines[index]
      if (!Number.isInteger(index) || index < 0 || !item) continue
      const productId = textValue(item.productId) ?? 'custom-item'
      const quantity =
        typeof item.quantity === 'number' && Number.isInteger(item.quantity) && item.quantity > 0
          ? item.quantity
          : 1
      await env.DB.prepare(
        'INSERT INTO order_items (order_reference, product_id, product_name, size_label, quantity, unit_price_kobo, confirmed) VALUES (?, ?, ?, ?, ?, ?, ?)',
      )
        .bind(
          reference,
          productId,
          productNames.get(productId) ?? (productId || 'Item to be confirmed'),
          textValue(item.size) ??
            (order.type === 'bakery-order' ? 'Size to be confirmed' : 'As requested'),
          quantity,
          price.unitPriceKobo,
          price.unitPriceKobo > 0 ? 1 : 0,
        )
        .run()
    }

    return json({ ok: true })
  } catch (error) {
    console.error('Could not update admin order.', error)
    return fail(
      'Could not save this order. Apply db/migrations/001_admin.sql to the D1 database first.',
      500,
    )
  }
}

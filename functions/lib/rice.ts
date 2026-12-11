import { reference as makeReference } from './validate'

export const RICE_BUSINESS_SLUG = 'rice-wholesale-warri'
export const RICE_ORDER_PREFIX = 'RWW'
export const RICE_ENQUIRY_PREFIX = 'REN'

/** Wholesale bags per line. Bakery cap is 999 loaves; rice orders are bulk. */
export const RICE_MAX_QUANTITY = 10_000

export const riceOrderStatuses = [
  'new',
  'contacted',
  'quoted',
  'confirmed',
  'ready_for_collection',
  'out_for_delivery',
  'completed',
  'cancelled',
] as const
export type RiceOrderStatus = (typeof riceOrderStatuses)[number]
export const riceOrderStatusSet = new Set<string>(riceOrderStatuses)

export const ricePaymentStatuses = ['unpaid', 'part_paid', 'paid'] as const
export type RicePaymentStatus = (typeof ricePaymentStatuses)[number]
export const ricePaymentStatusSet = new Set<string>(ricePaymentStatuses)

export const ricePaymentMethods = ['cash', 'transfer', 'pos', 'other'] as const
export type RicePaymentMethod = (typeof ricePaymentMethods)[number]
export const ricePaymentMethodSet = new Set<string>(ricePaymentMethods)

export const riceFulfilmentMethods = ['collection', 'delivery'] as const
export type RiceFulfilmentMethod = (typeof riceFulfilmentMethods)[number]
export const riceFulfilmentSet = new Set<string>(riceFulfilmentMethods)

export const riceEnquiryStatuses = ['new', 'contacted', 'converted', 'closed'] as const
export type RiceEnquiryStatus = (typeof riceEnquiryStatuses)[number]
export const riceEnquiryStatusSet = new Set<string>(riceEnquiryStatuses)

export const riceStockStatuses = ['unknown', 'in_stock', 'low', 'out_of_stock'] as const
export type RiceStockStatus = (typeof riceStockStatuses)[number]
export const riceStockStatusSet = new Set<string>(riceStockStatuses)

export function riceQuantity(value: unknown): number | null {
  const number = typeof value === 'number' ? value : Number(value)
  return Number.isInteger(number) && number >= 1 && number <= RICE_MAX_QUANTITY
    ? number
    : null
}

/** Naira amount -> kobo. Returns null for anything invalid or out of range. */
export function nairaToKobo(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null
  const amount = Number(value)
  if (!Number.isFinite(amount) || amount < 0 || amount > 100_000_000) return null
  return Math.round(amount * 100)
}

export function isUniqueError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '')
  return /unique|UNIQUE/i.test(message)
}

type ReferenceTable = 'rice_orders' | 'rice_enquiries'

/**
 * Next server reference for a rice table, e.g. RWW-2026-0007.
 * Callers MUST retry on a UNIQUE collision by regenerating (the count
 * will have moved) — see insertRiceOrderWithRetry usage in the endpoints.
 */
export async function nextRiceReference(
  db: D1Database,
  table: ReferenceTable,
  prefix: string,
): Promise<string> {
  const year = new Date().getFullYear()
  const countResult = await db
    .prepare(`SELECT COUNT(*) AS total FROM ${table} WHERE reference LIKE ?`)
    .bind(`${prefix}-${year}-%`)
    .all()
  const total = Number((countResult.results?.[0] as { total?: number } | undefined)?.total ?? 0)
  return makeReference(prefix, total + 1)
}

/** WAT (Africa/Lagos, UTC+1) start-of-day boundary for a YYYY-MM-DD date. */
export function watBoundary(value: string): string | null {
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

export interface RiceRange {
  from: string
  to: string
  fromDate: string
  toDate: string
}

export function defaultRiceMonthRange(): RiceRange {
  const watNow = new Date(Date.now() + 60 * 60 * 1000)
  const year = watNow.getUTCFullYear()
  const month = watNow.getUTCMonth()
  const fromDate = `${year}-${String(month + 1).padStart(2, '0')}-01`
  const toDate = new Date(Date.UTC(year, month + 1, 1)).toISOString().slice(0, 10)
  const from = watBoundary(fromDate)
  const to = watBoundary(toDate)
  // Both dates are constructed above, so the boundaries always exist.
  return { from: from ?? '', to: to ?? '', fromDate, toDate }
}

/** Parse ?from=&to= (YYYY-MM-DD, WAT) with a current-month default. */
export function parseRiceRange(params: URLSearchParams): RiceRange | null {
  const fallback = defaultRiceMonthRange()
  const fromDate = params.get('from') ?? fallback.fromDate
  const toDate = params.get('to') ?? fallback.toDate
  const from = watBoundary(fromDate)
  const to = watBoundary(toDate)
  if (!from || !to || to <= from) return null
  return { from, to, fromDate, toDate }
}

export interface RiceProductRow {
  id: string
  brand: string
  name: string
  bag_size_label: string | null
  bag_size_kg: number | null
  price_kobo: number | null
  stock_status: string
  stock_qty_bags: number | null
  image_key: string | null
  active: number
  sort_order: number
  created_at: string
  updated_at: string
}

export async function getRiceProduct(
  db: D1Database,
  productId: string,
): Promise<RiceProductRow | null> {
  const row = await db
    .prepare(
      `SELECT id, brand, name, bag_size_label, bag_size_kg, price_kobo,
              stock_status, stock_qty_bags, image_key, active, sort_order,
              created_at, updated_at
       FROM rice_products WHERE id = ?`,
    )
    .bind(productId)
    .first<RiceProductRow>()
  return row ?? null
}

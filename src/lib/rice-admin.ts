export type RiceOrderStatus =
  | 'new'
  | 'contacted'
  | 'quoted'
  | 'confirmed'
  | 'ready_for_collection'
  | 'out_for_delivery'
  | 'completed'
  | 'cancelled'

export const riceOrderStatuses: Array<{ value: RiceOrderStatus; label: string }> = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'quoted', label: 'Quoted' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'ready_for_collection', label: 'Ready for collection' },
  { value: 'out_for_delivery', label: 'Out for delivery' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export type RicePaymentStatus = 'unpaid' | 'part_paid' | 'paid'
export const ricePaymentStatuses: Array<{ value: RicePaymentStatus; label: string }> = [
  { value: 'unpaid', label: 'Unpaid' },
  { value: 'part_paid', label: 'Part paid' },
  { value: 'paid', label: 'Paid' },
]

export type RicePaymentMethod = 'cash' | 'transfer' | 'pos' | 'other'
export const ricePaymentMethods: Array<{ value: RicePaymentMethod; label: string }> = [
  { value: 'cash', label: 'Cash' },
  { value: 'transfer', label: 'Transfer' },
  { value: 'pos', label: 'POS' },
  { value: 'other', label: 'Other' },
]

export type RiceEnquiryStatus = 'new' | 'contacted' | 'converted' | 'closed'
export const riceEnquiryStatuses: Array<{ value: RiceEnquiryStatus; label: string }> = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'converted', label: 'Converted' },
  { value: 'closed', label: 'Closed' },
]

export type RiceStockStatus = 'unknown' | 'in_stock' | 'low' | 'out_of_stock'
export const riceStockStatuses: Array<{ value: RiceStockStatus; label: string }> = [
  { value: 'unknown', label: 'Unknown' },
  { value: 'in_stock', label: 'In stock' },
  { value: 'low', label: 'Low stock' },
  { value: 'out_of_stock', label: 'Out of stock' },
]

export interface RiceOrderLine {
  id: string
  productId: string | null
  productName: string
  bagSizeLabel: string | null
  quantity: number
  unitPriceKobo: number | null
  confirmed: boolean
  lineTotalKobo: number | null
}

export interface RiceOrder {
  reference: string
  source: string
  customerBusinessName: string | null
  customerName: string
  phone: string
  email: string | null
  fulfilment: string | null
  deliveryLocation: string | null
  requirements: string | null
  notes: string | null
  internalNote: string
  paymentStatus: string
  paymentMethod: string | null
  amountPaidKobo: number | null
  status: RiceOrderStatus
  createdAt: string
  updatedAt: string
  lines: RiceOrderLine[]
  totalKobo: number | null
  unpricedLines: number
}

export interface RiceOrderPriceUpdate {
  lineId: string
  unitPriceNaira: number | null
}

export interface RiceOrderUpdate {
  reference: string
  status: RiceOrderStatus
  paymentStatus: RicePaymentStatus
  paymentMethod: RicePaymentMethod | null
  amountPaidKobo: number | null
  internalNote: string
  prices: RiceOrderPriceUpdate[]
}

export interface ManualRiceLineInput {
  productId?: string | null
  productName?: string
  bagSizeLabel?: string | null
  quantity: number
  unitPriceNaira?: number | null
}

export interface ManualRiceOrderInput {
  customerBusinessName?: string
  customerName: string
  phone: string
  email?: string
  fulfilment: 'collection' | 'delivery'
  deliveryLocation?: string
  requirements?: string
  notes?: string
  internalNote?: string
  status?: RiceOrderStatus
  paymentStatus?: RicePaymentStatus
  paymentMethod?: RicePaymentMethod | null
  amountPaidKobo?: number | null
  lines: ManualRiceLineInput[]
}

export interface RiceEnquiry {
  reference: string
  name: string
  phone: string
  email: string | null
  message: string
  status: RiceEnquiryStatus
  internalNote: string
  convertedOrderReference: string | null
  createdAt: string
  updatedAt: string
}

export interface RiceProduct {
  id: string
  brand: string
  name: string
  bagSizeLabel: string | null
  bagSizeKg: number | null
  priceKobo: number | null
  price: number | null
  stockStatus: string
  stockQtyBags: number | null
  imageKey: string | null
  active: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export interface RiceStats {
  from: string
  to: string
  orders: { count: number; byStatus: Record<string, number> }
  sales: { totalKobo: number; unpricedLines: number }
  enquiries: { count: number; openCount: number }
  revenueByDay: Array<{ day: string; totalKobo: number; orders: number }>
  bestSellers: Array<{
    productId: string | null
    productName: string
    bagSizeLabel: string | null
    quantity: number
    totalKobo: number | null
  }>
}

export class RiceAdminAccessError extends Error {
  status: number
  constructor(message = 'Rice admin access was rejected.', status = 401) {
    super(message)
    this.name = 'RiceAdminAccessError'
    this.status = status
  }
}

const base = '/api/admin/rice'

async function errorMessage(response: Response): Promise<string> {
  try {
    const result = (await response.json()) as { error?: unknown }
    return typeof result.error === 'string' ? result.error : 'Request failed.'
  } catch {
    return 'Request failed.'
  }
}

async function requestJson<T>(
  token: string,
  path: string,
  init: RequestInit,
  pick: (result: Record<string, unknown>) => T,
): Promise<T> {
  const response = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init.headers ?? {}),
    },
    cache: 'no-store',
  })
  if (response.status === 401 || response.status === 503) {
    throw new RiceAdminAccessError(await errorMessage(response), response.status)
  }
  if (!response.ok) throw new Error(await errorMessage(response))
  const result = (await response.json()) as Record<string, unknown>
  if (result.ok !== true) throw new Error('The response was invalid.')
  return pick(result)
}

export interface RiceRangeQuery {
  from: string
  to: string
  status?: string
  q?: string
}

function rangePath(path: string, query: RiceRangeQuery): string {
  const params = new URLSearchParams({ from: query.from, to: query.to })
  if (query.status && query.status !== 'all') params.set('status', query.status)
  if (query.q?.trim()) params.set('q', query.q.trim())
  return `${path}?${params.toString()}`
}

export async function fetchRiceOrders(
  token: string,
  query: RiceRangeQuery,
  signal?: AbortSignal,
): Promise<RiceOrder[]> {
  return requestJson(token, rangePath('/orders', query), { signal }, (result) => {
    if (!Array.isArray(result.orders)) throw new Error('The orders response was invalid.')
    return result.orders as RiceOrder[]
  })
}

export async function createRiceOrder(
  token: string,
  input: ManualRiceOrderInput,
): Promise<string> {
  return requestJson(
    token,
    '/orders',
    { method: 'POST', body: JSON.stringify(input) },
    (result) => {
      if (typeof result.reference !== 'string') throw new Error('The order was not saved.')
      return result.reference
    },
  )
}

export async function updateRiceOrder(token: string, update: RiceOrderUpdate): Promise<void> {
  await requestJson(token, '/orders', { method: 'PATCH', body: JSON.stringify(update) }, () => undefined)
}

export async function fetchRiceEnquiries(
  token: string,
  query: RiceRangeQuery,
  signal?: AbortSignal,
): Promise<RiceEnquiry[]> {
  return requestJson(token, rangePath('/enquiries', query), { signal }, (result) => {
    if (!Array.isArray(result.enquiries)) throw new Error('The enquiries response was invalid.')
    return result.enquiries as RiceEnquiry[]
  })
}

export async function updateRiceEnquiry(
  token: string,
  update: {
    reference: string
    status: RiceEnquiryStatus
    internalNote: string
    convertedOrderReference: string | null
  },
): Promise<void> {
  await requestJson(
    token,
    '/enquiries',
    { method: 'PATCH', body: JSON.stringify(update) },
    () => undefined,
  )
}

export async function fetchRiceProducts(token: string, signal?: AbortSignal): Promise<RiceProduct[]> {
  return requestJson(token, '/products', { signal }, (result) => {
    if (!Array.isArray(result.products)) throw new Error('The products response was invalid.')
    return result.products as RiceProduct[]
  })
}

export async function createRiceProduct(
  token: string,
  input: {
    brand: string
    name: string
    bagSizeLabel?: string | null
    bagSizeKg?: number | null
    priceNaira?: number | null
    stockStatus?: RiceStockStatus
    stockQtyBags?: number | null
    imageKey?: string | null
    sortOrder?: number
  },
): Promise<string> {
  return requestJson(
    token,
    '/products',
    { method: 'POST', body: JSON.stringify(input) },
    (result) => {
      if (typeof result.id !== 'string') throw new Error('The product was not saved.')
      return result.id
    },
  )
}

export async function updateRiceProduct(
  token: string,
  update: {
    id: string
    brand?: string
    name?: string
    bagSizeLabel?: string | null
    bagSizeKg?: number | null
    priceNaira?: number | null
    stockStatus?: RiceStockStatus
    stockQtyBags?: number | null
    imageKey?: string | null
    active?: boolean
    sortOrder?: number
  },
): Promise<void> {
  await requestJson(
    token,
    '/products',
    { method: 'PATCH', body: JSON.stringify(update) },
    () => undefined,
  )
}

export async function fetchRiceStats(
  token: string,
  query: { from: string; to: string },
  signal?: AbortSignal,
): Promise<RiceStats> {
  const params = new URLSearchParams({ from: query.from, to: query.to })
  return requestJson(token, `/stats?${params.toString()}`, { signal }, (result) => result as unknown as RiceStats)
}

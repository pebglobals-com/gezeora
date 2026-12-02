export type AdminOrderStatus =
  | 'new'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'cancelled'

export const adminStatuses: Array<{ value: AdminOrderStatus; label: string }> = [
  { value: 'new', label: 'New' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'ready', label: 'Ready' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export interface AdminOrderLine {
  id: string
  productId: string
  productName: string
  sizeLabel: string
  quantity: number
  unitPriceKobo: number
  confirmed: boolean
  lineTotalKobo: number
}

export interface AdminOrder {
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
  status: AdminOrderStatus
  note: string
  statusUpdatedAt: string | null
  slot: string | null
  wholesale: boolean | null
  notes: string | null
  requirements: string | null
  fulfilment: string | null
  deliveryLocation: string | null
  lines: AdminOrderLine[]
  totalKobo: number
  unpricedLines: number
}

export interface AdminPriceUpdate {
  lineId: string
  unitPriceNaira: number
}

export interface AdminOrderUpdate {
  reference: string
  status: AdminOrderStatus
  note: string
  prices: AdminPriceUpdate[]
}

export class AdminAccessError extends Error {
  status: number

  constructor(message = 'Admin access was rejected.', status = 401) {
    super(message)
    this.name = 'AdminAccessError'
    this.status = status
  }
}

const endpoint = '/api/admin/orders'

async function errorMessage(response: Response): Promise<string> {
  try {
    const result = (await response.json()) as { error?: unknown }
    return typeof result.error === 'string' ? result.error : 'Request failed.'
  } catch {
    return 'Request failed.'
  }
}

export async function fetchAdminOrders(
  token: string,
  from: string,
  to: string,
  signal?: AbortSignal,
): Promise<AdminOrder[]> {
  const params = new URLSearchParams({ from, to })
  const response = await fetch(`${endpoint}?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    signal,
  })

  if (response.status === 401 || response.status === 503) {
    throw new AdminAccessError(await errorMessage(response), response.status)
  }
  if (!response.ok) {
    throw new Error(await errorMessage(response))
  }

  const result = (await response.json()) as { ok?: boolean; orders?: AdminOrder[] }
  if (result.ok !== true || !Array.isArray(result.orders)) {
    throw new Error('The orders response was invalid.')
  }
  return result.orders
}

export async function updateAdminOrder(
  token: string,
  update: AdminOrderUpdate,
): Promise<void> {
  const response = await fetch(endpoint, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(update),
  })

  if (response.status === 401 || response.status === 503) {
    throw new AdminAccessError(await errorMessage(response), response.status)
  }
  if (!response.ok) {
    throw new Error(await errorMessage(response))
  }

  const result = (await response.json()) as { ok?: boolean }
  if (result.ok !== true) throw new Error('The order update was not saved.')
}

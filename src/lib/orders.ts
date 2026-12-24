import type { Business } from '@/data/businesses'
import { riceBrandId, riceBrands } from '@/data/rice-gallery'
import { riceProducts } from '@/data/rice-products'
import { nextRiceReference } from '@/data/rice'
import type { QuoteLine } from '@/store/quote'

export interface RiceQuotePayload {
  businessName: string
  contactName: string
  phone: string
  email: string
  method: 'delivery' | 'collection'
  deliveryLocation: string
  requirements: string
  notes: string
  region?: string
  lines: QuoteLine[]
  cfTurnstile?: string
  company_website?: string
}

export type QuoteResult = {
  status: 'sent' | 'error'
  reference: string
}

export interface OrderItemPayload {
  productId: string
  quantity: number
  size?: string
}

export interface BakeryOrderPayload {
  customerName: string
  phone: string
  email: string
  business: string
  reference?: string
  slot: string
  wholesale: boolean
  fulfilment?: string
  region?: string
  date?: string
  notes: string
  items: OrderItemPayload[]
  paid?: boolean
  paymentReference?: string
  cfTurnstile?: string
  company_website?: string
}

export interface BakeryOrderResult {
  ok: boolean
  reference: string | null
  paid: boolean
}

const endpoint =
  (import.meta.env.VITE_ORDERS_ENDPOINT as string | undefined) ?? '/api/orders'

export async function submitBakeryOrder(payload: BakeryOrderPayload): Promise<BakeryOrderResult> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'bakery-order', ...payload }),
  })
  if (!response.ok) throw new Error('Request failed')
  const result = (await response.json()) as {
    ok?: boolean
    reference?: string | null
    paid?: boolean
  }
  return {
    ok: result.ok === true,
    reference: result.reference ?? null,
    paid: result.paid === true,
  }
}

export function riceQuoteMessage(
  business: Business,
  payload: RiceQuotePayload,
  reference: string,
  regionLabel?: string,
): string {
  const productLines = payload.lines.flatMap((line) => {
    const product = riceProducts.find((item) => item.id === line.productId)
    if (product) return [`- ${product.name} x${line.quantity}`]
    const brand = riceBrands.find((item) => riceBrandId(item.image) === line.productId)
    return brand ? [`- ${brand.caption} x${line.quantity}`] : []
  })

  return [
    `Quote request ${reference}`,
    '',
    `Business: ${payload.businessName || 'Not provided'}`,
    regionLabel ? `Region: ${regionLabel}` : null,
    `Contact: ${payload.contactName}`,
    `Phone: ${payload.phone}`,
    payload.email ? `Email: ${payload.email}` : null,
    payload.method === 'delivery'
      ? `Delivery to: ${payload.deliveryLocation}`
      : 'Fulfilment: Collection by arrangement',
    '',
    'Rice range / requirements:',
    ...(productLines.length > 0 ? productLines : [`- ${payload.requirements || 'Please send your current rice range and prices.'}`]),
    payload.requirements && productLines.length > 0 ? `- ${payload.requirements}` : null,
    payload.notes ? `\nNotes: ${payload.notes}` : null,
    '',
    'Please send the current range, prices and available quantities.',
  ]
    .filter((line): line is string => line !== null)
    .join('\n')
}

/** Rice quotes go to their own isolated endpoint (rice_* tables). */
const riceQuotesEndpoint = '/api/rice/quotes'

export async function submitRiceQuote(
  business: Business,
  payload: RiceQuotePayload,
): Promise<QuoteResult> {
  const clientReference = nextRiceReference(business)

  try {
    const response = await fetch(riceQuotesEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        business: business.slug,
        ...payload,
      }),
    })
    if (!response.ok) throw new Error('Request failed')
    const result = (await response.json()) as { ok?: boolean; reference?: string | null }
    if (result.ok !== true) throw new Error('Request failed')
    // Show the server-generated reference (honeypot fake-ok returns null).
    return { status: 'sent', reference: result.reference ?? clientReference }
  } catch {
    return { status: 'error', reference: clientReference }
  }
}

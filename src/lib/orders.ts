import type { Business } from '@/data/businesses'
import { riceProducts } from '@/data/rice-products'
import { nextRiceReference, riceWaLink } from '@/data/rice'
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
  lines: QuoteLine[]
  cfTurnstile?: string
  company_website?: string
}

export type QuoteResult = {
  status: 'sent' | 'whatsapp'
  reference: string
  url?: string
}

export interface BakeryOrderPayload {
  customerName: string
  phone: string
  email: string
  business: string
  reference?: string
  slot: string
  wholesale: boolean
  notes: string
  items: QuoteLine[]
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
): string {
  const productLines = payload.lines.flatMap((line) => {
    const product = riceProducts.find((item) => item.id === line.productId)
    return product ? [`- ${product.name} x${line.quantity}`] : []
  })

  return [
    `Quote request ${reference}`,
    '',
    `Business: ${payload.businessName || 'Not provided'}`,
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

export async function submitRiceQuote(
  business: Business,
  payload: RiceQuotePayload,
): Promise<QuoteResult> {
  const reference = nextRiceReference(business)
  const message = riceQuoteMessage(business, payload, reference)

  if (endpoint) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'rice-quote',
          business: business.slug,
          reference,
          ...payload,
        }),
      })
      if (!response.ok) throw new Error('Request failed')
      const result = (await response.json()) as { ok?: boolean }
      if (result.ok !== true) throw new Error('Request failed')
      return { status: 'sent', reference }
    } catch {
      return { status: 'whatsapp', reference, url: riceWaLink(business, message) }
    }
  }

  return { status: 'whatsapp', reference, url: riceWaLink(business, message) }
}

import { businessDisplayName, getBusiness, waHref } from '@/data/businesses'
import { getSite } from '@/lib/site'

export interface ContactPayload {
  name: string
  phone: string
  email: string
  business: string
  businessSlug?: string
  message: string
  cfTurnstile?: string
  company_website?: string
}

export type ContactResult =
  | { status: 'sent' }
  | { status: 'whatsapp'; url: string }
  | { status: 'error' }

const endpoint =
  (import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined) ?? '/api/contact'

function whatsappResult(payload: ContactPayload): ContactResult {
  const business = getBusiness(payload.businessSlug)
  if (!business) return { status: 'error' }
  const lines = [
    `Hello ${getSite() === 'group' ? business.name : businessDisplayName(business)}, I have an enquiry.`,
    `Name: ${payload.name}`,
    `Phone: ${payload.phone}`,
    payload.email ? `Email: ${payload.email}` : null,
    payload.business ? `Business: ${payload.business}` : null,
    '',
    payload.message,
  ].filter((line): line is string => line !== null)
  const url = waHref(business, lines.join('\n'))
  return url ? { status: 'whatsapp', url } : { status: 'error' }
}

export async function submitContact(payload: ContactPayload): Promise<ContactResult> {
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!response.ok) throw new Error('Request failed')
    return { status: 'sent' }
  } catch {
    return whatsappResult(payload)
  }
}

import { waLink } from '@/data/group'

export interface ContactPayload {
  name: string
  phone: string
  email: string
  business: string
  message: string
}

export type ContactResult = { status: 'sent' } | { status: 'whatsapp'; url: string }

const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined

export async function submitContact(payload: ContactPayload): Promise<ContactResult> {
  if (endpoint) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!response.ok) throw new Error('Request failed')
    return { status: 'sent' }
  }

  const lines = [
    'Hello Gezeora, I have an enquiry.',
    `Name: ${payload.name}`,
    `Phone: ${payload.phone}`,
    payload.email ? `Email: ${payload.email}` : null,
    payload.business ? `Business: ${payload.business}` : null,
    '',
    payload.message,
  ].filter((line): line is string => line !== null)

  return { status: 'whatsapp', url: waLink(lines.join('\n')) }
}

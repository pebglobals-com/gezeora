import { getEmailProvider } from '../lib/email'
import { clientIp, rateLimited } from '../lib/rate-limit'
import { verifyTurnstile } from '../lib/turnstile'
import { email as validEmail, phone as validPhone, text as validText } from '../lib/validate'
import { fail, json, type Context } from '../lib/types'

export const onRequestPost = async ({ request, env }: Context): Promise<Response> => {
  if (rateLimited(clientIp(request), 8)) {
    return fail('Too many requests. Please try again shortly or use WhatsApp.', 429)
  }

  const raw = await request.text()
  if (raw.length > 12_000) return fail('Request too large.', 413)

  let body: Record<string, unknown>
  try {
    body = JSON.parse(raw) as Record<string, unknown>
  } catch {
    return fail('Invalid request.')
  }

  if (typeof body.company_website === 'string' && body.company_website.trim() !== '') {
    return json({ ok: true, reference: null })
  }

  const token = (body.cfTurnstile as string) ?? (body['cf-turnstile-response'] as string)
  if (!(await verifyTurnstile(token, env.TURNSTILE_SECRET_KEY, clientIp(request)))) {
    return fail('Verification failed. Please reload the page and try again.', 403)
  }

  const name = validText(body.name, 120)
  const phoneNumber = validPhone(body.phone)
  const emailAddress = validEmail(body.email)
  const business = validText(body.business, 120)
  const message = validText(body.message, 4000)
  if (!name || !phoneNumber || !message) {
    return fail('Name, phone number and message are required.')
  }

  const countResult = await env.DB.prepare(
    'SELECT COUNT(*) AS total FROM contact_messages WHERE reference LIKE ?',
  )
    .bind(`CON-${new Date().getFullYear()}-%`)
    .all()
  const total = Number((countResult.results?.[0] as { total?: number } | undefined)?.total ?? 0)
  const reference = `CON-${new Date().getFullYear()}-${String(total + 1).padStart(4, '0')}`

  await env.DB.prepare(
    'INSERT INTO contact_messages (reference, name, phone, email, business, message, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
  )
    .bind(
      reference,
      name,
      phoneNumber,
      emailAddress,
      business,
      message,
      new Date().toISOString(),
    )
    .run()

  let notified = false
  const provider = getEmailProvider(env.RESEND_API_KEY)
  if (provider && env.NOTIFICATION_EMAIL) {
    try {
      await provider.send({
        to: env.NOTIFICATION_EMAIL,
        subject: `New website enquiry ${reference}`,
        text: [
          `Reference: ${reference}`,
          `Name: ${name}`,
          `Phone: ${phoneNumber}`,
          emailAddress ? `Email: ${emailAddress}` : null,
          business ? `Business: ${business}` : null,
          '',
          message,
        ]
          .filter((line): line is string => line !== null)
          .join('\n'),
      })
      notified = true
    } catch {
      notified = false
    }
  }

  return json({ ok: true, reference, notified })
}

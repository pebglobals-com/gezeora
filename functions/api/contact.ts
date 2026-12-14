import { getEmailProvider, parseRecipients } from '../lib/email'
import { clientIp, rateLimited } from '../lib/rate-limit'
import {
  RICE_BUSINESS_SLUG,
  RICE_ENQUIRY_PREFIX,
  isUniqueError,
  nextRiceReference,
} from '../lib/rice'
import { verifyTurnstile } from '../lib/turnstile'
import { siteFromHostname } from '../../src/lib/site'
import { email as validEmail, phone as validPhone, text as validText } from '../lib/validate'
import { fail, json, type Context } from '../lib/types'

export const onRequestPost = async ({ request, env }: Context): Promise<Response> => {
  if (rateLimited(clientIp(request), 8)) {
    return fail('Too many requests. Please try again shortly.', 429)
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

  // Host/slug enforcement on real domains: bakery slug only on the bakery
  // host, rice slug only on the rice host, no slug only on the group host.
  // Preview/localhost hosts (site resolution is null) keep prior behaviour;
  // the ?site= override is client-side only and invisible here.
  const realSite = siteFromHostname(new URL(request.url).hostname)
  if (realSite) {
    const slugForHost = validText(body.businessSlug, 80)
    const expectedSlug =
      realSite === 'bakery'
        ? 'big-dad-bakery-warri'
        : realSite === 'rice'
          ? RICE_BUSINESS_SLUG
          : null
    if (slugForHost !== expectedSlug) {
      return fail('Not found.', 404)
    }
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

  // Rice Depot isolation: additionally mirror rice enquiries into
  // rice_enquiries for the rice manager. Bakery/group behaviour above is
  // unchanged, and a failure here never fails the contact submission.
  // Only clean, validated fields are copied (no tokens/honeypot/raw body).
  if (validText(body.businessSlug, 80) === RICE_BUSINESS_SLUG) {
    try {
      const createdAt = new Date().toISOString()
      let riceReference: string | null = null
      for (let attempt = 0; attempt < 8 && riceReference === null; attempt += 1) {
        const candidate = await nextRiceReference(env.DB, 'rice_enquiries', RICE_ENQUIRY_PREFIX)
        try {
          await env.DB.prepare(
            `INSERT INTO rice_enquiries
               (reference, name, phone, email, message, status, internal_note,
                converted_order_reference, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, 'new', NULL, NULL, ?, ?)`,
          )
            .bind(candidate, name, phoneNumber, emailAddress, message, createdAt, createdAt)
            .run()
          riceReference = candidate
        } catch (error) {
          if (!isUniqueError(error)) throw error
        }
      }
    } catch (error) {
      console.error('Could not mirror rice enquiry.', error)
    }
  }

  // Recipient allowlist: each business slug has its own inbox, everything
  // else (including unknown/missing slugs) goes to the group inbox only.
  const groupRecipients = parseRecipients(env.GROUP_NOTIFY_TO, env.NOTIFICATION_EMAIL)
  const bakeryRecipients = parseRecipients(env.BAKERY_NOTIFY_TO)
  const riceRecipients = parseRecipients(env.RICE_NOTIFY_TO)
  const enquirySlug = validText(body.businessSlug, 80)
  let recipients = groupRecipients
  if (enquirySlug === 'big-dad-bakery-warri') {
    if (bakeryRecipients.length === 0) {
      console.warn('BAKERY_NOTIFY_TO is not set; falling back to GROUP_NOTIFY_TO.')
    }
    recipients = bakeryRecipients.length > 0 ? bakeryRecipients : groupRecipients
  } else if (enquirySlug === RICE_BUSINESS_SLUG) {
    if (riceRecipients.length === 0) {
      console.warn('RICE_NOTIFY_TO is not set; falling back to GROUP_NOTIFY_TO.')
    }
    recipients = riceRecipients.length > 0 ? riceRecipients : groupRecipients
  }

  let notified = false
  const provider = getEmailProvider(env.RESEND_API_KEY, env.EMAIL_FROM)
  if (!provider) {
    console.warn('RESEND_API_KEY is not set; enquiry notification email skipped.')
  } else {
    if (!env.EMAIL_FROM) {
      console.warn('EMAIL_FROM is not set; enquiry notification email skipped.')
    } else if (recipients.length === 0) {
      console.warn('No group notification recipients configured; enquiry email skipped.')
    } else {
      try {
        await provider.send({
          to: recipients,
          replyTo: emailAddress ?? undefined,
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
  }

  return json({ ok: true, reference, notified })
}

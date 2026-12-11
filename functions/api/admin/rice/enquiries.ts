import { requireRiceAdmin } from '../../../lib/admin'
import { clientIp, rateLimited } from '../../../lib/rate-limit'
import { parseRiceRange, riceEnquiryStatusSet } from '../../../lib/rice'
import { fail, json, type Context } from '../../../lib/types'
import { text as validText } from '../../../lib/validate'

interface EnquiryRow {
  reference: string
  name: string
  phone: string
  email: string | null
  message: string
  status: string
  internal_note: string | null
  converted_order_reference: string | null
  created_at: string
  updated_at: string
}

function mapEnquiry(row: EnquiryRow) {
  return {
    reference: row.reference,
    name: row.name,
    phone: row.phone,
    email: row.email,
    message: row.message,
    status: row.status,
    internalNote: row.internal_note ?? '',
    convertedOrderReference: row.converted_order_reference,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export const onRequestGet = async ({ request, env }: Context): Promise<Response> => {
  if (rateLimited(`rice-admin:${clientIp(request)}`, 120)) {
    return fail('Too many requests. Please try again shortly.', 429)
  }
  const unauthorized = requireRiceAdmin(request, env)
  if (unauthorized) return unauthorized

  const url = new URL(request.url)
  const range = parseRiceRange(url.searchParams)
  if (!range) return fail('Choose a valid date range.')

  const status = url.searchParams.get('status')
  if (status !== null && status !== 'all' && !riceEnquiryStatusSet.has(status)) {
    return fail('Choose a valid enquiry status.')
  }
  const query = (url.searchParams.get('q') ?? '').trim()
  if (query.length > 100) return fail('Search is too long.')

  const conditions: string[] = ['created_at >= ?', 'created_at < ?']
  const binds: unknown[] = [range.from, range.to]
  if (status !== null && status !== 'all') {
    conditions.push('status = ?')
    binds.push(status)
  }
  if (query) {
    const like = `%${query}%`
    conditions.push('(reference LIKE ? OR name LIKE ? OR phone LIKE ? OR message LIKE ?)')
    binds.push(like, like, like, like)
  }

  try {
    const result = await env.DB.prepare(
      `SELECT reference, name, phone, email, message, status, internal_note,
              converted_order_reference, created_at, updated_at
       FROM rice_enquiries
       WHERE ${conditions.join(' AND ')}
       ORDER BY created_at DESC
       LIMIT 1000`,
    )
      .bind(...binds)
      .all<EnquiryRow>()
    const enquiries = ((result.results ?? []) as EnquiryRow[]).map(mapEnquiry)
    return json({ ok: true, enquiries, from: range.fromDate, to: range.toDate })
  } catch (error) {
    console.error('Could not load rice enquiries.', error)
    return fail('Could not load enquiries.', 500)
  }
}

export const onRequestPatch = async ({ request, env }: Context): Promise<Response> => {
  if (rateLimited(`rice-admin:${clientIp(request)}`, 120)) {
    return fail('Too many requests. Please try again shortly.', 429)
  }
  const unauthorized = requireRiceAdmin(request, env)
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
  if (!reference) return fail('Enquiry reference is required.')

  let status: string | undefined
  if (body.status !== undefined) {
    const value = validText(body.status, 40)
    if (!value || !riceEnquiryStatusSet.has(value)) return fail('Choose a valid enquiry status.')
    status = value
  }

  let internalNote: string | null | undefined
  if (body.internalNote !== undefined) {
    if (body.internalNote === null || body.internalNote === '') {
      internalNote = null
    } else {
      const value = validText(body.internalNote, 500)
      if (!value) return fail('Internal notes must be 500 characters or fewer.')
      internalNote = value
    }
  }

  let convertedOrderReference: string | null | undefined
  if (body.convertedOrderReference !== undefined) {
    if (body.convertedOrderReference === null || body.convertedOrderReference === '') {
      convertedOrderReference = null
    } else {
      const value = validText(body.convertedOrderReference, 40)
      if (!value) return fail('Converted order reference is invalid.')
      convertedOrderReference = value
    }
  }

  try {
    const current = await env.DB.prepare(
      'SELECT reference, status, internal_note, converted_order_reference FROM rice_enquiries WHERE reference = ?',
    )
      .bind(reference)
      .first<{
        reference: string
        status: string
        internal_note: string | null
        converted_order_reference: string | null
      }>()
    if (!current) return fail('Rice enquiry not found.', 404)

    if (convertedOrderReference) {
      const order = await env.DB.prepare('SELECT reference FROM rice_orders WHERE reference = ?')
        .bind(convertedOrderReference)
        .first<{ reference: string }>()
      if (!order) return fail('Converted order reference does not match a rice order.')
    }

    const now = new Date().toISOString()
    await env.DB.batch([
      env.DB.prepare(
        `UPDATE rice_enquiries
         SET status = ?, internal_note = ?, converted_order_reference = ?, updated_at = ?
         WHERE reference = ?`,
      ).bind(
        status ?? current.status,
        internalNote === undefined ? current.internal_note : internalNote,
        convertedOrderReference === undefined
          ? current.converted_order_reference
          : convertedOrderReference,
        now,
        reference,
      ),
    ])
    return json({ ok: true })
  } catch (error) {
    console.error('Could not update rice enquiry.', error)
    return fail('Could not save this enquiry.', 500)
  }
}

import { fail, json, type Context } from '../../lib/types'
import { text as validText } from '../../lib/validate'

export const onRequestPost = async ({ request, env }: Context): Promise<Response> => {
  if (!env.PAYSTACK_SECRET_KEY) {
    return fail('Card payments are not configured.', 503)
  }

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return fail('Invalid request.')
  }

  const reference = validText(body.reference, 150)
  if (!reference) return fail('Payment reference is required.')

  try {
    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      { headers: { Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}` } },
    )
    if (!response.ok) return fail('We could not verify that payment.', 502)
    const result = (await response.json()) as {
      status?: boolean
      data?: { status?: string; amount?: number; reference?: string }
    }
    const paid = result.status === true && result.data?.status === 'success'
    return json({
      ok: true,
      paid,
      reference: result.data?.reference ?? reference,
      amount: result.data?.amount ?? null,
    })
  } catch {
    return fail('We could not verify that payment.', 502)
  }
}

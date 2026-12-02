import { fail, type Env } from './types'

function constantTimeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) return false
  let mismatch = 0
  for (let index = 0; index < left.length; index += 1) {
    mismatch |= left.charCodeAt(index) ^ right.charCodeAt(index)
  }
  return mismatch === 0
}

export function requireAdmin(request: Request, env: Env): Response | null {
  const expected = env.ADMIN_TOKEN
  if (!expected) {
    return fail('Admin access is not configured.', 503)
  }

  const authorization = request.headers.get('authorization')
  const token = authorization?.startsWith('Bearer ')
    ? authorization.slice(7).trim()
    : request.headers.get('x-admin-token')?.trim()

  if (!token || !constantTimeEqual(token, expected)) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized.' }), {
      status: 401,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'WWW-Authenticate': 'Bearer',
      },
    })
  }

  return null
}

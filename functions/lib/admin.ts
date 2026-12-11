import { fail, type Env } from './types'

function constantTimeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) return false
  let mismatch = 0
  for (let index = 0; index < left.length; index += 1) {
    mismatch |= left.charCodeAt(index) ^ right.charCodeAt(index)
  }
  return mismatch === 0
}

function requireToken(
  request: Request,
  expected: string | undefined,
  notConfiguredMessage: string,
): Response | null {
  if (!expected) {
    return fail(notConfiguredMessage, 503)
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

/** Bakery/group admin. Accepts ONLY ADMIN_TOKEN. Behaviour unchanged. */
export function requireAdmin(request: Request, env: Env): Response | null {
  return requireToken(request, env.ADMIN_TOKEN, 'Admin access is not configured.')
}

/** Rice Depot admin. Accepts ONLY RICE_ADMIN_TOKEN (never ADMIN_TOKEN). */
export function requireRiceAdmin(request: Request, env: Env): Response | null {
  return requireToken(request, env.RICE_ADMIN_TOKEN, 'Rice admin access is not configured.')
}

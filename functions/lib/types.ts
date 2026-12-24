export interface Env {
  DB: D1Database
  TURNSTILE_SECRET_KEY?: string
  RESEND_API_KEY?: string
  EMAIL_FROM?: string
  GROUP_NOTIFY_TO?: string
  BAKERY_NOTIFY_TO?: string
  BAKERY_PH_NOTIFY_TO?: string
  RICE_NOTIFY_TO?: string
  RICE_PH_NOTIFY_TO?: string
  NOTIFICATION_EMAIL?: string
  PAYSTACK_SECRET_KEY?: string
  ADMIN_TOKEN?: string
  RICE_ADMIN_TOKEN?: string
}

export interface Context {
  request: Request
  env: Env
}

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}

export function fail(message: string, status = 400): Response {
  return json({ ok: false, error: message }, status)
}

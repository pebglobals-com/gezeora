const buckets = new Map<string, number[]>()

export function rateLimited(ip: string, limit = 8, windowMs = 60_000): boolean {
  const now = Date.now()
  const recent = (buckets.get(ip) ?? []).filter((time) => now - time < windowMs)
  if (recent.length >= limit) {
    buckets.set(ip, recent)
    return true
  }
  recent.push(now)
  buckets.set(ip, recent)
  if (buckets.size > 2000) {
    for (const [key, times] of buckets) {
      if (now - (times[times.length - 1] ?? 0) > windowMs) buckets.delete(key)
    }
  }
  return false
}

export function clientIp(request: Request): string {
  return (
    request.headers.get('cf-connecting-ip') ??
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown'
  )
}

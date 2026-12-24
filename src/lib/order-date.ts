export type OrderWindowKey = 'morning' | 'afternoon' | 'late'

export const ORDER_WINDOWS: Record<OrderWindowKey, string> = {
  morning: '8:00 AM – 12:00 PM',
  afternoon: '12:00 PM – 4:00 PM',
  late: '4:00 PM – 6:00 PM',
}

export const WINDOW_END_MINUTES: Record<OrderWindowKey, number> = {
  morning: 12 * 60,
  afternoon: 16 * 60,
  late: 18 * 60,
}

/** Today's date (yyyy-mm-dd) in Africa/Lagos time. */
export function lagosTodayISO(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

/** Minutes since midnight (Africa/Lagos) right now. */
export function lagosNowMinutes(): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Lagos',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date())
  const hour = Number(parts.find((part) => part.type === 'hour')?.value ?? 0)
  const minute = Number(parts.find((part) => part.type === 'minute')?.value ?? 0)
  return hour * 60 + minute
}

export function addDaysISO(iso: string, days: number): string {
  const [year, month, day] = iso.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day + days))
  return date.toISOString().slice(0, 10)
}

/** "2026-12-31" -> "Thu, 31 Dec 2026" */
export function formatLongDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number)
  if (!year || !month || !day) return iso
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)))
}

/** Earliest selectable date: today (Lagos), or tomorrow once every window today has ended. */
export function minOrderDateISO(): string {
  const today = lagosTodayISO()
  return lagosNowMinutes() >= WINDOW_END_MINUTES.late ? addDaysISO(today, 1) : today
}

/** True when the given window has already ended on the given date (Lagos). */
export function isWindowEnded(dateISO: string, windowKey: OrderWindowKey): boolean {
  return dateISO === lagosTodayISO() && lagosNowMinutes() >= WINDOW_END_MINUTES[windowKey]
}

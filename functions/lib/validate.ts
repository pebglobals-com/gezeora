export function text(value: unknown, max = 2000): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed.length > 0 && trimmed.length <= max ? trimmed : null
}

export function phone(value: unknown): string | null {
  const candidate = text(value, 40)
  if (!candidate) return null
  const digits = candidate.replace(/\D/g, '')
  return digits.length >= 10 && digits.length <= 15 ? candidate : null
}

export function email(value: unknown): string | null {
  const candidate = text(value, 200)
  if (!candidate) return null
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate) ? candidate : null
}

export function quantity(value: unknown): number | null {
  const number = typeof value === 'number' ? value : Number(value)
  return Number.isInteger(number) && number >= 1 && number <= 999 ? number : null
}

export function reference(prefix: string, sequence: number): string {
  return `${prefix}-${new Date().getFullYear()}-${String(sequence).padStart(4, '0')}`
}

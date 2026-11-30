import { getBusiness } from '@/data/businesses'
import { group } from '@/data/group'

export const BAKERY_SLUG = 'big-dad-bakery-warri'
export const bakery = getBusiness(BAKERY_SLUG)!

export const bakeryCartKey = `cart:${BAKERY_SLUG}`
const referenceKey = `order-ref:${BAKERY_SLUG}`
const lastReferenceKey = `order-ref-last:${BAKERY_SLUG}`

export function bakeryHref(path = ''): string {
  return `/businesses/${BAKERY_SLUG}${path}`
}

export function bakeryWaLink(message?: string): string {
  const base = `https://wa.me/${bakery.whatsappNumber ?? group.contact.whatsappNumber}`
  if (!message) return base
  let text = message.replace(/^Hello Gezeora,?/i, `Hello ${bakery.name},`)
  if (!text.startsWith('Hello')) text = `Hello ${bakery.name},\n\n${text}`
  return `${base}?text=${encodeURIComponent(text)}`
}

export function nextBakeryReference(): string {
  const year = new Date().getFullYear()
  const stored = Number(window.localStorage.getItem(referenceKey) ?? '0')
  const sequence = Number.isFinite(stored) && stored > 0 ? stored + 1 : 1
  window.localStorage.setItem(referenceKey, String(sequence))
  const reference = `BDW-${year}-${String(sequence).padStart(4, '0')}`
  window.localStorage.setItem(lastReferenceKey, reference)
  return reference
}

export function lastBakeryReference(): string | null {
  return window.localStorage.getItem(lastReferenceKey)
}

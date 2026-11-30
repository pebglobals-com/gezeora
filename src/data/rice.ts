import { getBusiness, type Business } from '@/data/businesses'
import { group } from '@/data/group'

export const RICE_SLUG = 'rice-wholesale-warri'
export const riceBusiness = getBusiness(RICE_SLUG)!

const referenceKeys = new Map<string, string>([
  ['rice-wholesale-warri', 'RWW'],
  ['rice-wholesale-port-harcourt', 'RPH'],
])

export function riceHref(business: Business, path = ''): string {
  return `/businesses/${business.slug}${path}`
}

export function riceWaLink(business: Business, message?: string): string {
  const base = `https://wa.me/${business.whatsappNumber ?? group.contact.whatsappNumber}`
  if (!message) return base
  const text = message.startsWith('Hello')
    ? message
    : `Hello ${business.name},\n\n${message}`
  return `${base}?text=${encodeURIComponent(text)}`
}

export function riceReferencePrefix(business: Business): string {
  return referenceKeys.get(business.slug) ?? 'RWQ'
}

function referenceStorageKey(business: Business) {
  return `quote-ref:${business.slug}`
}

function lastReferenceStorageKey(business: Business) {
  return `quote-ref-last:${business.slug}`
}

export function nextRiceReference(business: Business): string {
  const year = new Date().getFullYear()
  const stored = Number(window.localStorage.getItem(referenceStorageKey(business)) ?? '0')
  const sequence = Number.isFinite(stored) && stored > 0 ? stored + 1 : 1
  window.localStorage.setItem(referenceStorageKey(business), String(sequence))
  const reference = `${riceReferencePrefix(business)}-${year}-${String(sequence).padStart(4, '0')}`
  window.localStorage.setItem(lastReferenceStorageKey(business), reference)
  return reference
}

export function lastRiceReference(business: Business): string | null {
  return window.localStorage.getItem(lastReferenceStorageKey(business))
}

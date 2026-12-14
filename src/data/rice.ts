import { getBusiness, waHref, type Business } from '@/data/businesses'
import { getSite, siteUrl } from '@/lib/site'

export const RICE_SLUG = 'rice-wholesale-warri'
export const riceBusiness = getBusiness(RICE_SLUG)!

const referenceKeys = new Map<string, string>([
  ['rice-wholesale-warri', 'RWW'],
  ['rice-wholesale-port-harcourt', 'RPH'],
])

export function riceHref(business: Business, path = ''): string {
  if (business.slug !== RICE_SLUG) {
    return `/businesses/${business.slug}${path}`
  }
  const target = path === '' ? '/' : path.startsWith('/') ? path : `/${path}`
  const site = getSite()
  if (site === 'rice') return target
  // See bakeryHref: on the group site the legacy path hard-redirects.
  if (site === 'group') return `/businesses/${business.slug}${target === '/' ? '' : target}`
  return siteUrl('rice', target)
}

export function riceWaLink(business: Business, message?: string): string | null {
  const text = message && !message.startsWith('Hello')
    ? `Hello ${business.name},\n\n${message}`
    : message
  return waHref(business, text)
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

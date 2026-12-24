import { businessDisplayName, getBusiness, waHref } from '@/data/businesses'
import { getSite, siteUrl } from '@/lib/site'

export const BAKERY_SLUG = 'big-dad-bakery-warri'
export const bakery = getBusiness(BAKERY_SLUG)!

export const bakeryCartKey = `cart:${BAKERY_SLUG}`
const referenceKey = `order-ref:${BAKERY_SLUG}`
const lastReferenceKey = `order-ref-last:${BAKERY_SLUG}`

export function bakeryHref(path = ''): string {
  const target = path === '' ? '/' : path.startsWith('/') ? path : `/${path}`
  const site = getSite()
  if (site === 'bakery') return target
  // On the group site, keep the legacy in-app path: the group router
  // hard-redirects it to the bakery subdomain, and direct hits are 301ed
  // by the Pages middleware. This keeps existing group <Link>s working.
  if (site === 'group') return `/businesses/${BAKERY_SLUG}${target === '/' ? '' : target}`
  return siteUrl('bakery', target)
}

export function bakeryWaLink(message?: string): string | null {
  if (!message) return waHref(bakery)
  let text = message.replace(/^Hello Gezeora,?/i, `Hello ${businessDisplayName(bakery)},`)
  if (!text.startsWith('Hello')) text = `Hello ${businessDisplayName(bakery)},\n\n${text}`
  return waHref(bakery, text)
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

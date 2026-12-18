export type SiteId = 'group' | 'bakery' | 'rice'

export const SITE_ORIGINS: Record<SiteId, string> = {
  group: 'https://gezeora.com',
  bakery: 'https://bakery.gezeora.com',
  rice: 'https://rice.gezeora.com',
}

export interface SiteMeta {
  title: string
  description: string
  ogImage: string
}

/** Per-host default meta used by the Pages middleware HTML rewrite (Phase 1, Risk 4). */
export const SITE_META: Record<SiteId, SiteMeta> = {
  group: {
    title: 'Gezeora Commercial Enterprises Nigeria — Bakery and rice sales in Warri',
    description:
      'Gezeora Commercial Enterprises Nigeria: Gezeora Commercial Enterprise Bakery Warri and Gezeora Commercial Enterprise Rice Sales Depot Warri.',
    ogImage: '/images/og/gezeora-home.jpg',
  },
  bakery: {
    title: 'Gezeora Commercial Enterprise Bakery Warri — Fresh bread in Warri',
    description:
      'Big Dad, D-Boss, Gezeora Whole Wheat, 12 Hours Rich Tea Bread and Rich Dad breads from Gezeora Commercial Enterprise Bakery Warri. Choose your size and order on WhatsApp.',
    ogImage: '/images/og/gezeora-home.jpg',
  },
  rice: {
    title: 'Gezeora Commercial Enterprise Rice Sales Depot Warri — Rice wholesale in Warri',
    description:
      'Rice wholesale enquiries in Warri. Request the current range, quantities and prices from Gezeora Commercial Enterprise Rice Sales Depot Warri.',
    ogImage: '/images/og/gezeora-home.jpg',
  },
}

function normalizeHostname(hostname: string): string {
  return hostname.toLowerCase().split(':')[0]?.trim() ?? ''
}

/**
 * Pure hostname → site mapping. Shared by the browser client and the Pages
 * Functions middleware (functions import this module relatively).
 */
export function siteFromHostname(hostname: string): SiteId | null {
  const host = normalizeHostname(hostname)
  if (host === 'bakery.gezeora.com' || host === 'www.bakery.gezeora.com') return 'bakery'
  if (host === 'rice.gezeora.com' || host === 'www.rice.gezeora.com') return 'rice'
  if (host === 'gezeora.com' || host === 'www.gezeora.com') return 'group'
  return null
}

/** Returns the owning site for www hosts that must 301 to their canonical origin. */
export function siteFromWwwHostname(hostname: string): SiteId | null {
  const host = normalizeHostname(hostname)
  if (host === 'www.gezeora.com') return 'group'
  if (host === 'www.bakery.gezeora.com') return 'bakery'
  if (host === 'www.rice.gezeora.com') return 'rice'
  return null
}

export function isPreviewHostname(hostname: string): boolean {
  const host = normalizeHostname(hostname)
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host.endsWith('.localhost') ||
    host.endsWith('.pages.dev')
  )
}

export function isPagesDevHostname(hostname: string): boolean {
  return normalizeHostname(hostname).endsWith('.pages.dev')
}

function isSiteId(value: unknown): value is SiteId {
  return value === 'group' || value === 'bakery' || value === 'rice'
}

const OVERRIDE_KEY = 'gezeora:site-override'

/** Resolve the site from a query string only (used server-side for previews). */
export function siteFromSearch(search: string): SiteId | null {
  const value = new URLSearchParams(search).get('site')
  return isSiteId(value) ? value : null
}

/**
 * Browser-side site resolution. Real hostnames always win. On localhost /
 * *.pages.dev previews the `?site=` override applies and is remembered for
 * the session so local testing of all three sites works without DNS.
 */
export function getSite(): SiteId {
  if (typeof window === 'undefined') return 'group'

  const real = siteFromHostname(window.location.hostname)
  if (real) return real

  try {
    const fromQuery = siteFromSearch(window.location.search)
    if (fromQuery) {
      window.sessionStorage.setItem(OVERRIDE_KEY, fromQuery)
      return fromQuery
    }
    const stored = window.sessionStorage.getItem(OVERRIDE_KEY)
    if (isSiteId(stored)) return stored
  } catch {
    // sessionStorage unavailable (e.g. blocked storage) — fall through to group.
  }

  return 'group'
}

/**
 * URL for a path on another (or the same) site.
 * - Real hosts: absolute canonical origin (full-page navigation semantics).
 * - Previews/localhost: same-origin path, with `?site=` added when the target
 *   site differs from the currently resolved site.
 */
export function siteUrl(site: SiteId, path = '/'): string {
  const target = path.startsWith('/') ? path : `/${path}`

  if (typeof window !== 'undefined' && isPreviewHostname(window.location.hostname)) {
    if (getSite() === site) return target
    const separator = target.includes('?') ? '&' : '?'
    return `${target}${separator}site=${site}`
  }

  return `${SITE_ORIGINS[site]}${target}`
}

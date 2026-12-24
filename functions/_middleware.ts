import {
  SITE_META,
  SITE_ORIGINS,
  isPagesDevHostname,
  isPreviewHostname,
  siteFromHostname,
  siteFromSearch,
  siteFromWwwHostname,
  type SiteId,
} from '../src/lib/site'

interface MiddlewareContext {
  request: Request
  next: () => Promise<Response>
}

const BAKERY_PREFIX = '/businesses/big-dad-bakery-warri'
const RICE_PREFIX = '/businesses/rice-wholesale-warri'

const GROUP_ONLY_ON_SUBHOST = new Set(['/about', '/values', '/privacy', '/terms'])
const BAKERY_ONLY_PAGES = ['/shop', '/cart', '/checkout', '/gallery', '/order-confirmation']
const RICE_ONLY_PAGES = ['/products', '/order', '/cart', '/checkout', '/request-quote']

function isBakeryOnlyApi(pathname: string): boolean {
  return (
    pathname.startsWith('/api/orders') ||
    pathname.startsWith('/api/paystack') ||
    pathname.startsWith('/api/admin/orders')
  )
}

function isRiceOnlyApi(pathname: string): boolean {
  return pathname.startsWith('/api/rice') || pathname.startsWith('/api/admin/rice')
}

function isPathUnder(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`)
}

function notFound(): Response {
  return new Response('Not Found', {
    status: 404,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
    },
  })
}

function withPreviewNoindex(response: Response): Response {
  const headers = new Headers(response.headers)
  headers.set('X-Robots-Tag', 'noindex, nofollow')
  const nullBodyStatus =
    response.status === 204 || response.status === 205 || response.status === 304
  return new Response(nullBodyStatus ? null : response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

function redirectTo(site: SiteId, path: string, requestUrl: URL): Response {
  const target = new URL(`${SITE_ORIGINS[site]}${path}`)
  target.search = requestUrl.search
  return Response.redirect(target.toString(), 301)
}

function escapeAttribute(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function setMetaContent(
  html: string,
  attribute: 'name' | 'property',
  key: string,
  content: string,
): string {
  const pattern = new RegExp(`<meta\\s+[^>]*${attribute}="${key}"[^>]*>`)
  const match = html.match(pattern)
  const escaped = escapeAttribute(content)
  if (!match) {
    return html.replace('</head>', `    <meta ${attribute}="${key}" content="${escaped}" />\n  </head>`)
  }
  const tag = match[0]
  const replaced = /content="[^"]*"/.test(tag)
    ? tag.replace(/content="[^"]*"/, `content="${escaped}"`)
    : tag.replace(/\/?>$/, ` content="${escaped}" />`)
  return html.replace(tag, replaced)
}

/**
 * Per-host HTML meta rewrite (Risk 4) so non-JS scrapers see the right
 * title/description/OG/canonical for the resolved site. The React app still
 * owns runtime meta via useSeo; this only fixes the served shell.
 */
async function rewriteHtml(
  response: Response,
  site: SiteId,
  requestUrl: URL,
  method: string,
): Promise<Response> {
  if (method !== 'GET') return response
  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.includes('text/html')) return response

  const meta = SITE_META[site]
  const realSite = siteFromHostname(requestUrl.hostname)
  const canonicalOrigin = realSite ? SITE_ORIGINS[site] : requestUrl.origin
  const canonicalUrl = `${canonicalOrigin}${requestUrl.pathname}`
  const ogImage = `${canonicalOrigin}${meta.ogImage}`

  let html = await response.text()
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttribute(meta.title)}</title>`)
  html = setMetaContent(html, 'name', 'description', meta.description)
  html = setMetaContent(html, 'property', 'og:title', meta.title)
  html = setMetaContent(html, 'property', 'og:description', meta.description)
  html = setMetaContent(html, 'property', 'og:url', canonicalUrl)
  html = setMetaContent(html, 'property', 'og:image', ogImage)
  html = setMetaContent(html, 'name', 'twitter:title', meta.title)
  html = setMetaContent(html, 'name', 'twitter:description', meta.description)
  html = html.replace(/\s*<link rel="canonical"[^>]*>/, '')
  html = html.replace(
    '</head>',
    `    <link rel="canonical" href="${escapeAttribute(canonicalUrl)}" />\n  </head>`,
  )

  const headers = new Headers(response.headers)
  headers.set('content-type', 'text/html; charset=utf-8')
  return new Response(html, { status: response.status, headers })
}

async function handleRequest(
  request: Request,
  next: MiddlewareContext['next'],
): Promise<Response> {
  const url = new URL(request.url)
  const pathname = url.pathname
  const hostname = url.hostname.toLowerCase()

  // www hosts canonicalise to the owning site's bare host before any routing.
  const wwwSite = siteFromWwwHostname(hostname)
  if (wwwSite) {
    return redirectTo(wwwSite, pathname, url)
  }

  const site = siteFromHostname(hostname)
  const previewSite =
    site === null && isPreviewHostname(hostname) ? siteFromSearch(url.search) : null
  const effectiveSite = site ?? previewSite

  const pass = async (): Promise<Response> => {
    const response = await next()
    return effectiveSite
      ? rewriteHtml(response, effectiveSite, url, request.method)
      : response
  }

  // Localhost / *.pages.dev previews: client-side site resolution owns routing
  // (the server cannot see the session-remembered override). API token checks
  // still apply inside each endpoint. Real hosts are enforced below.
  if (site === null) return pass()

  // Legacy /businesses/<slug>/… paths: 301 to the owning subdomain root path
  // (or strip the prefix when already on that subdomain).
  if (isPathUnder(pathname, BAKERY_PREFIX)) {
    return redirectTo('bakery', pathname.slice(BAKERY_PREFIX.length) || '/', url)
  }
  if (isPathUnder(pathname, RICE_PREFIX)) {
    return redirectTo('rice', pathname.slice(RICE_PREFIX.length) || '/', url)
  }

  if (site === 'group') {
    if (pathname === '/businesses') {
      const target = new URL(`${SITE_ORIGINS.group}/`)
      target.search = url.search
      target.hash = 'businesses'
      return Response.redirect(target.toString(), 301)
    }

    // Legacy root bakery paths (previously client-side redirects).
    if (pathname === '/shop' || pathname === '/cart' || pathname === '/checkout') {
      return redirectTo('bakery', pathname, url)
    }
    if (pathname.startsWith('/product/')) {
      return redirectTo('bakery', `/shop${pathname.slice('/product'.length)}`, url)
    }

    if (
      pathname === '/admin' ||
      isPathUnder(pathname, '/admin/orders') ||
      isPathUnder(pathname, '/admin/rice') ||
      isBakeryOnlyApi(pathname) ||
      isRiceOnlyApi(pathname)
    ) {
      return notFound()
    }
    return pass()
  }

  if (site === 'bakery') {
    if (isRiceOnlyApi(pathname) || isPathUnder(pathname, '/admin/rice')) {
      return notFound()
    }
    if (pathname === '/admin') {
      return redirectTo('bakery', '/admin/orders', url)
    }
    if (GROUP_ONLY_ON_SUBHOST.has(pathname)) {
      return redirectTo('group', pathname, url)
    }
    if (isPathUnder(pathname, '/businesses')) {
      return redirectTo('group', pathname, url)
    }
    if (RICE_ONLY_PAGES.some((page) => isPathUnder(pathname, page))) {
      return notFound()
    }
    return pass()
  }

  // rice host
  if (isBakeryOnlyApi(pathname) || isPathUnder(pathname, '/admin/orders')) {
    return notFound()
  }
  if (pathname === '/admin') {
    return redirectTo('rice', '/admin/rice', url)
  }
  if (GROUP_ONLY_ON_SUBHOST.has(pathname)) {
    return redirectTo('group', pathname, url)
  }
  if (isPathUnder(pathname, '/businesses')) {
    return redirectTo('group', pathname, url)
  }
  if (BAKERY_ONLY_PAGES.some((page) => isPathUnder(pathname, page))) {
    return notFound()
  }
  return pass()
}

export const onRequest = async ({ request, next }: MiddlewareContext): Promise<Response> => {
  const response = await handleRequest(request, next)
  const hostname = new URL(request.url).hostname
  return isPagesDevHostname(hostname) ? withPreviewNoindex(response) : response
}

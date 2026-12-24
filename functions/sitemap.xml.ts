import { businesses, regionsForBusiness } from '../src/data/businesses'
import { products } from '../src/data/products'
import { isPagesDevHostname, siteFromHostname, type SiteId } from '../src/lib/site'

const groupPaths = ['/', '/about', '/values', '/contact', '/privacy', '/terms']

function regionPaths(slug: string): string[] {
  const business = businesses.find((item) => item.slug === slug)
  if (!business) return []
  return regionsForBusiness(business).map((region) => `/contact/${region.slug}`)
}

const bakeryPaths = [
  '/',
  '/shop',
  '/gallery',
  '/contact',
  ...regionPaths('big-dad-bakery-warri'),
  ...products.map((product) => `/shop/${product.slug}`),
]

const ricePaths = ['/', '/products', '/order', '/cart', '/checkout', '/contact', ...regionPaths('rice-wholesale-warri')]

function pathsFor(site: SiteId | null): string[] {
  if (site === 'bakery') return bakeryPaths
  if (site === 'rice') return ricePaths
  return groupPaths
}

export const onRequestGet = async ({ request }: { request: Request }): Promise<Response> => {
  const url = new URL(request.url)
  if (isPagesDevHostname(url.hostname)) {
    return new Response('Not Found', {
      status: 404,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    })
  }
  const origin = url.origin
  const site = siteFromHostname(url.hostname)
  const today = new Date().toISOString().slice(0, 10)
  const urls = pathsFor(site)
    .map(
      (path) =>
        `  <url><loc>${origin}${path}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq></url>`,
    )
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  })
}

import { businesses } from '../src/data/businesses'
import { products } from '../src/data/products'

function staticPaths(): string[] {
  return ['/', '/about', '/values', '/businesses', '/contact', '/privacy', '/terms']
}

function businessPaths(): string[] {
  const paths: string[] = []
  for (const business of businesses.filter((item) => item.status === 'live')) {
    const base = `/businesses/${business.slug}`
    paths.push(base)
    if (business.slug === 'big-dad-bakery-warri') {
      paths.push(`${base}/shop`, `${base}/gallery`, `${base}/contact`)
      for (const product of products) paths.push(`${base}/shop/${product.slug}`)
    }
    if (business.slug === 'rice-wholesale-warri') {
      paths.push(`${base}/products`, `${base}/request-quote`, `${base}/contact`)
    }
  }
  return paths
}

export const onRequestGet = async ({ request }: { request: Request }): Promise<Response> => {
  const origin = new URL(request.url).origin
  const today = new Date().toISOString().slice(0, 10)
  const urls = [...staticPaths(), ...businessPaths()]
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

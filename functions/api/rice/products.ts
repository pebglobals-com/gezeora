import { clientIp, rateLimited } from '../../lib/rate-limit'
import type { RiceProductRow } from '../../lib/rice'
import { fail, json, type Context } from '../../lib/types'

/**
 * Public read-only rice catalogue (active variants only).
 * Built in Phase 2a; the public rice pages are wired to it in Phase 2b.
 */
export const onRequestGet = async ({ request, env }: Context): Promise<Response> => {
  if (rateLimited(`rice-products:${clientIp(request)}`, 120)) {
    return fail('Too many requests. Please try again shortly.', 429)
  }

  try {
    const result = await env.DB.prepare(
      `SELECT id, brand, name, bag_size_label, bag_size_kg, price_kobo,
              stock_status, stock_qty_bags, image_key, active, sort_order,
              created_at, updated_at
       FROM rice_products
       WHERE active = 1
       ORDER BY sort_order ASC, name ASC`,
    ).all<RiceProductRow>()

    const products = ((result.results ?? []) as RiceProductRow[]).map((row) => ({
      id: row.id,
      brand: row.brand,
      name: row.name,
      bagSizeLabel: row.bag_size_label,
      bagSizeKg: row.bag_size_kg,
      // packSize/price mirror the shape of src/data/rice-products.ts for 2b.
      packSize: row.bag_size_label,
      priceKobo: row.price_kobo,
      price: row.price_kobo === null ? null : row.price_kobo / 100,
      stockStatus: row.stock_status,
      stockQtyBags: row.stock_qty_bags,
      imageKey: row.image_key,
      sortOrder: row.sort_order,
    }))

    return new Response(JSON.stringify({ ok: true, products }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=60',
      },
    })
  } catch (error) {
    console.error('Could not load rice products.', error)
    return fail('Rice catalogue is not available yet.', 503)
  }
}

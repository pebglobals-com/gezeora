import { requireRiceAdmin } from '../../../lib/admin'
import { clientIp, rateLimited } from '../../../lib/rate-limit'
import {
  getRiceProduct,
  nairaToKobo,
  riceStockStatusSet,
  type RiceProductRow,
} from '../../../lib/rice'
import { fail, json, type Context } from '../../../lib/types'
import { text as validText } from '../../../lib/validate'

function mapProduct(row: RiceProductRow) {
  return {
    id: row.id,
    brand: row.brand,
    name: row.name,
    bagSizeLabel: row.bag_size_label,
    bagSizeKg: row.bag_size_kg,
    priceKobo: row.price_kobo,
    price: row.price_kobo === null ? null : row.price_kobo / 100,
    stockStatus: row.stock_status,
    stockQtyBags: row.stock_qty_bags,
    imageKey: row.image_key,
    active: row.active === 1,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100)
}

function parseOptionalInt(
  value: unknown,
  min: number,
  max: number,
): number | null | undefined {
  if (value === undefined) return undefined
  if (value === null || value === '') return null
  const number = Number(value)
  if (!Number.isInteger(number) || number < min || number > max) return null
  return number
}

export const onRequestGet = async ({ request, env }: Context): Promise<Response> => {
  if (rateLimited(`rice-admin:${clientIp(request)}`, 120)) {
    return fail('Too many requests. Please try again shortly.', 429)
  }
  const unauthorized = requireRiceAdmin(request, env)
  if (unauthorized) return unauthorized

  try {
    const result = await env.DB.prepare(
      `SELECT id, brand, name, bag_size_label, bag_size_kg, price_kobo,
              stock_status, stock_qty_bags, image_key, active, sort_order,
              created_at, updated_at
       FROM rice_products
       ORDER BY sort_order ASC, name ASC`,
    ).all<RiceProductRow>()
    const products = ((result.results ?? []) as RiceProductRow[]).map(mapProduct)
    return json({ ok: true, products })
  } catch (error) {
    console.error('Could not load rice products.', error)
    return fail('Could not load the rice catalogue.', 500)
  }
}

export const onRequestPost = async ({ request, env }: Context): Promise<Response> => {
  if (rateLimited(`rice-admin:${clientIp(request)}`, 120)) {
    return fail('Too many requests. Please try again shortly.', 429)
  }
  const unauthorized = requireRiceAdmin(request, env)
  if (unauthorized) return unauthorized

  const raw = await request.text()
  if (raw.length > 30_000) return fail('Request too large.', 413)
  let body: Record<string, unknown>
  try {
    body = JSON.parse(raw) as Record<string, unknown>
  } catch {
    return fail('Invalid request.')
  }

  const brand = validText(body.brand, 120)
  const name = validText(body.name, 120) ?? brand
  if (!brand || !name) return fail('Brand and product name are required.')

  const bagSizeLabel = validText(body.bagSizeLabel, 60)
  const bagSizeKg = parseOptionalInt(body.bagSizeKg, 0, 1000)
  if (bagSizeKg === null) return fail('Bag size in kg is invalid.')

  let priceKobo: number | null = null
  if (body.priceNaira !== undefined && body.priceNaira !== null && body.priceNaira !== '') {
    priceKobo = nairaToKobo(body.priceNaira)
    if (priceKobo === null) return fail('Price is invalid.')
  } else if (body.priceKobo !== undefined && body.priceKobo !== null && body.priceKobo !== '') {
    const kobo = Number(body.priceKobo)
    if (!Number.isInteger(kobo) || kobo < 0 || kobo > 10_000_000_000) return fail('Price is invalid.')
    priceKobo = kobo === 0 ? null : kobo
  }

  const stockStatusRaw = validText(body.stockStatus, 40) ?? 'unknown'
  if (!riceStockStatusSet.has(stockStatusRaw)) return fail('Choose a valid stock status.')
  const stockQtyBags = parseOptionalInt(body.stockQtyBags, 0, 1_000_000)
  if (stockQtyBags === null) return fail('Stock quantity is invalid.')
  const imageKey = validText(body.imageKey, 200)
  const sortOrderRaw = parseOptionalInt(body.sortOrder, 0, 10000)
  if (sortOrderRaw === null) return fail('Sort order is invalid.')
  const active = body.active === undefined ? 1 : body.active === true || body.active === 1 ? 1 : 0

  const requestedId = validText(body.id, 100)
  const id = requestedId ? slugify(requestedId) : slugify(`${brand}-${name}-${bagSizeLabel ?? ''}`)
  if (!id) return fail('Product id is invalid.')
  const existing = await getRiceProduct(env.DB, id).catch(() => null)
  if (existing) return fail('A product with this id already exists.', 409)

  const now = new Date().toISOString()
  try {
    await env.DB.prepare(
      `INSERT INTO rice_products
         (id, brand, name, bag_size_label, bag_size_kg, price_kobo, stock_status,
          stock_qty_bags, image_key, active, sort_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        id,
        brand,
        name,
        bagSizeLabel,
        bagSizeKg ?? null,
        priceKobo,
        stockStatusRaw,
        stockQtyBags ?? null,
        imageKey,
        active,
        sortOrderRaw ?? 0,
        now,
        now,
      )
      .run()
  } catch (error) {
    console.error('Could not create rice product.', error)
    return fail('Could not save the product.', 500)
  }
  return json({ ok: true, id }, 201)
}

export const onRequestPatch = async ({ request, env }: Context): Promise<Response> => {
  if (rateLimited(`rice-admin:${clientIp(request)}`, 120)) {
    return fail('Too many requests. Please try again shortly.', 429)
  }
  const unauthorized = requireRiceAdmin(request, env)
  if (unauthorized) return unauthorized

  const raw = await request.text()
  if (raw.length > 30_000) return fail('Request too large.', 413)
  let body: Record<string, unknown>
  try {
    body = JSON.parse(raw) as Record<string, unknown>
  } catch {
    return fail('Invalid request.')
  }

  const id = validText(body.id, 100)
  if (!id) return fail('Product id is required.')

  try {
    const current = await getRiceProduct(env.DB, id)
    if (!current) return fail('Rice product not found.', 404)

    const brand = body.brand === undefined ? current.brand : validText(body.brand, 120)
    const name = body.name === undefined ? current.name : validText(body.name, 120)
    if (!brand || !name) return fail('Brand and product name are required.')

    const bagSizeLabel =
      body.bagSizeLabel === undefined
        ? current.bag_size_label
        : body.bagSizeLabel === null || body.bagSizeLabel === ''
          ? null
          : validText(body.bagSizeLabel, 60)
    if (body.bagSizeLabel !== undefined && body.bagSizeLabel !== null && body.bagSizeLabel !== '' && !bagSizeLabel) {
      return fail('Bag size label is invalid.')
    }

    const bagSizeKg =
      body.bagSizeKg === undefined ? current.bag_size_kg : parseOptionalInt(body.bagSizeKg, 0, 1000)
    if (bagSizeKg === null && body.bagSizeKg !== undefined && body.bagSizeKg !== null && body.bagSizeKg !== '') {
      return fail('Bag size in kg is invalid.')
    }

    let priceKobo: number | null | undefined
    if (body.priceNaira !== undefined) {
      if (body.priceNaira === null || body.priceNaira === '') {
        priceKobo = null
      } else {
        priceKobo = nairaToKobo(body.priceNaira)
        if (priceKobo === null) return fail('Price is invalid.')
      }
    } else if (body.priceKobo !== undefined) {
      if (body.priceKobo === null || body.priceKobo === '') {
        priceKobo = null
      } else {
        const kobo = Number(body.priceKobo)
        if (!Number.isInteger(kobo) || kobo < 0 || kobo > 10_000_000_000) return fail('Price is invalid.')
        priceKobo = kobo === 0 ? null : kobo
      }
    }

    let stockStatus: string | undefined
    if (body.stockStatus !== undefined) {
      const value = validText(body.stockStatus, 40)
      if (!value || !riceStockStatusSet.has(value)) return fail('Choose a valid stock status.')
      stockStatus = value
    }
    const stockQtyBags =
      body.stockQtyBags === undefined
        ? current.stock_qty_bags
        : parseOptionalInt(body.stockQtyBags, 0, 1_000_000)
    if (stockQtyBags === null && body.stockQtyBags !== undefined && body.stockQtyBags !== null && body.stockQtyBags !== '') {
      return fail('Stock quantity is invalid.')
    }
    const imageKey =
      body.imageKey === undefined
        ? current.image_key
        : body.imageKey === null || body.imageKey === ''
          ? null
          : validText(body.imageKey, 200)
    const sortOrder =
      body.sortOrder === undefined ? current.sort_order : parseOptionalInt(body.sortOrder, 0, 10000)
    if (sortOrder === null) return fail('Sort order is invalid.')
    const active =
      body.active === undefined ? current.active : body.active === true || body.active === 1 ? 1 : 0

    const now = new Date().toISOString()
    await env.DB.batch([
      env.DB.prepare(
        `UPDATE rice_products
         SET brand = ?, name = ?, bag_size_label = ?, bag_size_kg = ?, price_kobo = ?,
             stock_status = ?, stock_qty_bags = ?, image_key = ?, active = ?,
             sort_order = ?, updated_at = ?
         WHERE id = ?`,
      ).bind(
        brand,
        name,
        bagSizeLabel,
        bagSizeKg ?? null,
        priceKobo === undefined ? current.price_kobo : priceKobo,
        stockStatus ?? current.stock_status,
        stockQtyBags ?? null,
        imageKey,
        active,
        sortOrder ?? current.sort_order,
        now,
        id,
      ),
    ])
    return json({ ok: true })
  } catch (error) {
    console.error('Could not update rice product.', error)
    return fail('Could not save the product.', 500)
  }
}

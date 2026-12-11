import { requireRiceAdmin } from '../../../lib/admin'
import { clientIp, rateLimited } from '../../../lib/rate-limit'
import { parseRiceRange } from '../../../lib/rice'
import { fail, json, type Context } from '../../../lib/types'

interface CountRow {
  total: number
}

interface StatusRow {
  status: string
  total: number
}

interface DayRow {
  day: string
  total_kobo: number
  orders: number
}

interface BestSellerRow {
  product_id: string | null
  product_name: string
  bag_size_label: string | null
  quantity: number
  total_kobo: number | null
}

/**
 * Rice-only sales summary. Sales total = priced lines on non-cancelled
 * orders (unpriced lines excluded from money, counted separately).
 */
export const onRequestGet = async ({ request, env }: Context): Promise<Response> => {
  if (rateLimited(`rice-admin:${clientIp(request)}`, 120)) {
    return fail('Too many requests. Please try again shortly.', 429)
  }
  const unauthorized = requireRiceAdmin(request, env)
  if (unauthorized) return unauthorized

  const url = new URL(request.url)
  const range = parseRiceRange(url.searchParams)
  if (!range) return fail('Choose a valid date range.')

  try {
    const [orderCount, statusCounts, sales, unpriced, enquiryCounts, byDay, bestSellers] =
      await Promise.all([
        env.DB.prepare(
          'SELECT COUNT(*) AS total FROM rice_orders WHERE created_at >= ? AND created_at < ?',
        )
          .bind(range.from, range.to)
          .all<CountRow>(),
        env.DB.prepare(
          `SELECT status, COUNT(*) AS total FROM rice_orders
           WHERE created_at >= ? AND created_at < ? GROUP BY status`,
        )
          .bind(range.from, range.to)
          .all<StatusRow>(),
        env.DB.prepare(
          `SELECT COALESCE(SUM(i.unit_price_kobo * i.quantity), 0) AS total
           FROM rice_orders o
           JOIN rice_order_items i ON i.order_reference = o.reference
           WHERE o.created_at >= ? AND o.created_at < ?
             AND o.status <> 'cancelled' AND i.unit_price_kobo IS NOT NULL`,
        )
          .bind(range.from, range.to)
          .all<CountRow>(),
        env.DB.prepare(
          `SELECT COUNT(*) AS total
           FROM rice_orders o
           JOIN rice_order_items i ON i.order_reference = o.reference
           WHERE o.created_at >= ? AND o.created_at < ?
             AND o.status <> 'cancelled' AND i.unit_price_kobo IS NULL`,
        )
          .bind(range.from, range.to)
          .all<CountRow>(),
        env.DB.prepare(
          `SELECT
             COUNT(*) AS total,
             SUM(CASE WHEN status IN ('new', 'contacted') THEN 1 ELSE 0 END) AS open_total
           FROM rice_enquiries
           WHERE created_at >= ? AND created_at < ?`,
        )
          .bind(range.from, range.to)
          .all<{ total: number; open_total: number | null }>(),
        env.DB.prepare(
          `SELECT date(o.created_at, '+1 hour') AS day,
                  COALESCE(SUM(i.unit_price_kobo * i.quantity), 0) AS total_kobo,
                  COUNT(DISTINCT o.reference) AS orders
           FROM rice_orders o
           LEFT JOIN rice_order_items i
             ON i.order_reference = o.reference AND i.unit_price_kobo IS NOT NULL
           WHERE o.created_at >= ? AND o.created_at < ? AND o.status <> 'cancelled'
           GROUP BY day
           ORDER BY day ASC`,
        )
          .bind(range.from, range.to)
          .all<DayRow>(),
        env.DB.prepare(
          `SELECT i.product_id, i.product_name, i.bag_size_label,
                  SUM(i.quantity) AS quantity,
                  SUM(i.unit_price_kobo * i.quantity) AS total_kobo
           FROM rice_orders o
           JOIN rice_order_items i ON i.order_reference = o.reference
           WHERE o.created_at >= ? AND o.created_at < ? AND o.status <> 'cancelled'
           GROUP BY i.product_id, i.product_name, i.bag_size_label
           ORDER BY quantity DESC, total_kobo DESC
           LIMIT 10`,
        )
          .bind(range.from, range.to)
          .all<BestSellerRow>(),
      ])

    const countOf = (rows: Array<{ total: number }> | undefined) =>
      Number((rows?.[0] as CountRow | undefined)?.total ?? 0)
    const enquiryRow = (enquiryCounts.results?.[0] ?? { total: 0, open_total: 0 }) as {
      total: number
      open_total: number | null
    }

    return json({
      ok: true,
      from: range.fromDate,
      to: range.toDate,
      orders: {
        count: countOf(orderCount.results as CountRow[] | undefined),
        byStatus: Object.fromEntries(
          ((statusCounts.results ?? []) as StatusRow[]).map((row) => [row.status, Number(row.total)]),
        ),
      },
      sales: {
        totalKobo: countOf(sales.results as CountRow[] | undefined),
        unpricedLines: countOf(unpriced.results as CountRow[] | undefined),
      },
      enquiries: {
        count: Number(enquiryRow.total ?? 0),
        openCount: Number(enquiryRow.open_total ?? 0),
      },
      revenueByDay: ((byDay.results ?? []) as DayRow[]).map((row) => ({
        day: row.day,
        totalKobo: Number(row.total_kobo ?? 0),
        orders: Number(row.orders ?? 0),
      })),
      bestSellers: ((bestSellers.results ?? []) as BestSellerRow[]).map((row) => ({
        productId: row.product_id,
        productName: row.product_name,
        bagSizeLabel: row.bag_size_label,
        quantity: Number(row.quantity ?? 0),
        totalKobo: row.total_kobo === null ? null : Number(row.total_kobo),
      })),
    })
  } catch (error) {
    console.error('Could not load rice sales stats.', error)
    return fail('Could not load rice sales summary.', 500)
  }
}

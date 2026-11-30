import { bakery } from '@/data/bakery'
import { products } from '@/data/products'
import type { CartLine } from '@/store/cart'

export function cartOrderMessage(
  lines: CartLine[],
  intro = `Hello ${bakery.name}, I would like to place an order.`,
) {
  const items = lines.flatMap((line) => {
    const product = products.find((item) => item.id === line.productId)
    return product ? [`- ${product.name} x${line.quantity}`] : []
  })

  return `${intro}\n\nItems:\n${items.join(
    '\n',
  )}\n\nPlease confirm availability, pack sizes and pricing.`
}

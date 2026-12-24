import { bakery } from '@/data/bakery'
import { businessDisplayName } from '@/data/businesses'
import { products } from '@/data/products'
import type { CartLine } from '@/store/cart'

export function cartOrderMessage(
  lines: CartLine[],
  intro = `Hello ${businessDisplayName(bakery)}, I would like to place an order.`,
) {
  const items = lines.flatMap((line) => {
    const product = products.find((item) => item.id === line.productId)
    if (!product) return []
    const size = line.size ? ` (${line.size.label})` : ' (size to be confirmed)'
    return [`- ${product.name}${size} x${line.quantity}`]
  })

  return `${intro}\n\nItems:\n${items.join(
    '\n',
  )}\n\nPlease confirm availability and pricing.`
}

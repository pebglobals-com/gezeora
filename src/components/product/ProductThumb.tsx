import { SmartImage } from '@/components/ui/SmartImage'
import { brands } from '@/data/products'
import { cn } from '@/lib/utils'

interface ProductThumbProps {
  product: {
    image?: string
    name: string
    brand?: string
    alt?: string
  }
  className?: string
  sizes?: string
}

export function ProductThumb({ product, className, sizes = '96px' }: ProductThumbProps) {
  const brand = brands.find((item) => item.name === product.brand)

  return (
    <div className={cn('overflow-hidden rounded-2xl border border-ink/5 bg-white', className)}>
      {product.image ? (
        <SmartImage
          imageKey={product.image}
          alt={product.alt ?? product.name}
          sizes={sizes}
          className="h-full w-full object-contain p-1"
        />
      ) : (
        <div
          className="flex h-full w-full items-center justify-center"
          style={{ backgroundColor: `${brand?.accent ?? '#0A3FBF'}12` }}
        >
          <span
            className="font-display text-xl font-bold"
            style={{ color: brand?.accent ?? '#0A3FBF' }}
          >
            {(product.brand ?? product.name).charAt(0)}
          </span>
        </div>
      )}
    </div>
  )
}

import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { SmartImage } from '@/components/ui/SmartImage'
import { bakeryHref, bakeryWaLink } from '@/data/bakery'
import type { Product } from '@/data/products'
import { brands } from '@/data/products'
import { priceLabel } from '@/lib/format'
import { useBakeryCartStore } from '@/store/cart'
import { useUIStore } from '@/store/ui'

export function ProductCard({ product }: { product: Product }) {
  const add = useBakeryCartStore((state) => state.add)
  const showToast = useUIStore((state) => state.showToast)
  const brand = brands.find((item) => item.name === product.brand)
  const askHref = bakeryWaLink(`I would like to ask about ${product.name}.`)

  const handleAdd = () => {
    add(product.id)
    showToast({ title: 'Added to cart', description: product.name })
  }

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-ink/5 bg-white shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-lifted motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <Link
        to={bakeryHref(`/shop/${product.slug}`)}
        aria-label={`View ${product.name}`}
        className="relative block aspect-[4/5] overflow-hidden bg-white"
      >
        {product.image ? (
          <SmartImage
            imageKey={product.image}
            alt={product.name}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="h-full w-full object-contain p-6 transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <span className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
            <span
              className="grid size-16 place-items-center rounded-2xl font-display text-2xl font-bold text-white"
              style={{ backgroundColor: brand?.accent ?? '#0A3FBF' }}
            >
              {product.brand.charAt(0)}
            </span>
            <span className="mt-4 font-display text-lg font-semibold text-ink/80">
              {product.brand}
            </span>
            <span className="mt-1 text-xs text-ink/45">Product photo coming soon</span>
          </span>
        )}

        {product.badges && product.badges.length > 0 && (
          <span className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
            {product.badges.slice(0, 2).map((badge) => (
              <Badge key={badge}>{badge}</Badge>
            ))}
          </span>
        )}

        <Badge tone="white" className="absolute right-3 top-3 shadow-soft">
          {product.category}
        </Badge>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-ink/45">
          <span
            className="size-1.5 rounded-full"
            style={{ backgroundColor: brand?.accent ?? '#0A3FBF' }}
            aria-hidden
          />
          {product.brand}
        </p>
        <h3 className="mt-2 font-display text-lg font-semibold leading-snug tracking-tight text-ink">
          <Link
            to={bakeryHref(`/shop/${product.slug}`)}
            className="transition-colors hover:text-royal-700"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink/55">
          {product.description}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-sm font-semibold text-ink">{priceLabel(product.price)}</p>
            {product.price > 0 ? (
              <p className="mt-0.5 text-[11px] text-ink/40">{product.packSize ?? 'Per pack'}</p>
            ) : (
              askHref && (
                <a
                  href={askHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 inline-block text-[11px] font-semibold text-accent hover:underline"
                >
                  Ask on WhatsApp
                </a>
              )
            )}
          </div>
          <button
            type="button"
            onClick={handleAdd}
            aria-label={`Add ${product.name} to cart`}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-royal-600 text-white shadow-[0_8px_20px_-8px_rgba(10,63,191,0.6)] transition-all duration-300 hover:bg-royal-700 hover:shadow-[0_12px_24px_-8px_rgba(10,63,191,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aqua focus-visible:ring-offset-2 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <Plus className="size-5" aria-hidden />
          </button>
        </div>
      </div>
    </article>
  )
}

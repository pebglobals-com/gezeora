import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { SmartImage } from '@/components/ui/SmartImage'
import { bakery, bakeryHref } from '@/data/bakery'
import { businessDisplayName } from '@/data/businesses'
import { WhatsAppRegionButton } from '@/components/whatsapp/WhatsAppRegionButton'
import { brands, type Product } from '@/data/products'
import { priceLabel } from '@/lib/format'

export function ProductCard({ product }: { product: Product }) {
  const brand = brands.find((item) => item.name === product.brand)
  const askMessage = `Hello ${businessDisplayName(bakery)}, I would like to ask about ${product.name}.`

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-charcoal/10 bg-white shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-lifted motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <Link
        to={bakeryHref(`/shop/${product.slug}`)}
        aria-label={`View ${product.name}`}
        className="relative block aspect-[4/5] overflow-hidden bg-white"
      >
        {product.image ? (
          <SmartImage
            imageKey={product.image}
            alt={product.alt ?? product.name}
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
            <span className="mt-4 font-display text-lg font-semibold text-charcoal/80">
              {product.brand}
            </span>
            <span className="mt-1 text-xs text-charcoal/45">Photo unavailable</span>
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
        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/45">
          <span
            className="size-1.5 rounded-full"
            style={{ backgroundColor: brand?.accent ?? '#0A3FBF' }}
            aria-hidden
          />
          {product.brand}
        </p>
        <h3 className="mt-2 font-display text-lg font-semibold leading-snug tracking-tight text-charcoal">
          <Link
            to={bakeryHref(`/shop/${product.slug}`)}
            className="transition-colors hover:text-wine"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-charcoal/55">
          {product.description}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-sm font-semibold text-charcoal">{priceLabel(product.price)}</p>
            {product.price > 0 ? (
              <p className="mt-0.5 text-[11px] text-charcoal/40">{product.packSize ?? 'Per pack'}</p>
            ) : (
              <WhatsAppRegionButton
                business={bakery}
                message={askMessage}
                className="mt-0.5 cursor-pointer text-[11px] font-semibold text-accent hover:underline"
              >
                Ask on WhatsApp
              </WhatsAppRegionButton>
            )}
          </div>
          <Link
            to={bakeryHref(`/shop/${product.slug}`)}
            aria-label={`Choose a size for ${product.name}`}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-wine text-ivory shadow-[0_8px_20px_-8px_rgba(94,18,36,0.55)] transition-all duration-300 hover:bg-wine-800 hover:shadow-[0_12px_24px_-8px_rgba(94,18,36,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <Plus className="size-5" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  )
}

import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { ProductCard } from '@/components/product/ProductCard'
import { Badge } from '@/components/ui/Badge'
import { Button, ButtonAnchor, ButtonLink } from '@/components/ui/Button'
import { SmartImage } from '@/components/ui/SmartImage'
import { bakery, bakeryHref, bakeryWaLink } from '@/data/bakery'
import { brands, products, type BreadSizeOption } from '@/data/products'
import { useSeo } from '@/hooks/useSeo'
import { priceLabel } from '@/lib/format'
import { useBakeryCartStore } from '@/store/cart'
import { useUIStore } from '@/store/ui'

export default function ProductDetail() {
  const { slug } = useParams()
  const product = products.find((item) => item.slug === slug)

  useSeo({
    title: product ? `${product.name} · ${bakery.name}` : `Product not found · ${bakery.name}`,
    description: product
      ? `${product.name} from ${bakery.name} in Warri. Choose a size and confirm pricing on WhatsApp.`
      : `Product not found at ${bakery.name}.`,
  })

  const [quantity, setQuantity] = useState(1)
  const [size, setSize] = useState<BreadSizeOption | undefined>()
  const add = useBakeryCartStore((state) => state.add)
  const showToast = useUIStore((state) => state.showToast)

  useEffect(() => {
    setQuantity(1)
    setSize(undefined)
  }, [slug])

  if (!product) {
    return (
      <section className="bg-ivory">
        <div className="container-x flex min-h-[60svh] items-center justify-center py-20 text-center">
          <div className="max-w-md">
            <p className="eyebrow-gold justify-center">Product</p>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-charcoal">
              We couldn&apos;t find that product.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-charcoal/55">
              It may have been renamed or removed from the range.
            </p>
            <ButtonLink to={bakeryHref('/shop')} variant="wine" className="mt-6">
              <ArrowLeft className="size-4" aria-hidden />
              Back to the shop
            </ButtonLink>
          </div>
        </div>
      </section>
    )
  }

  const brand = brands.find((item) => item.name === product.brand)

  const related = products
    .filter(
      (item) =>
        item.id !== product.id &&
        (item.brand === product.brand || item.category === product.category),
    )
    .slice(0, 3)
  const relatedIds = new Set(related.map((item) => item.id))
  const suggestions = [
    ...related,
    ...products.filter((item) => item.id !== product.id && !relatedIds.has(item.id)),
  ].slice(0, 3)

  const handleAdd = () => {
    if (!size) {
      showToast({ title: 'Choose a size', description: 'Select a bread size before adding.' })
      return
    }
    add(product.id, quantity, size)
    showToast({
      title: 'Added to cart',
      description: `${quantity} × ${product.name} (${size.label})`,
    })
  }

  const waHref = size
    ? bakeryWaLink(
        `I would like to order:\n- ${product.name} (${size.label}) x${quantity}\n\nPlease confirm availability and pricing.`,
      )
    : null
  const askHref = bakeryWaLink(`I would like to ask about ${product.name}.`)

  return (
    <section className="bg-ivory">
      <div className="container-x py-10 sm:py-14">
        <nav aria-label="Breadcrumb" className="text-xs text-charcoal/45">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link to="/" className="transition-colors hover:text-charcoal">
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link to={bakeryHref()} className="transition-colors hover:text-charcoal">
                {bakery.shortName}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link to={bakeryHref('/shop')} className="transition-colors hover:text-charcoal">
                Shop
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="max-w-[16rem] truncate font-medium text-charcoal/70">
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-white shadow-soft">
            {product.image ? (
              <SmartImage
                imageKey={product.image}
                alt={product.alt ?? product.name}
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="aspect-[4/5] w-full object-contain p-6 sm:p-10"
              />
            ) : (
              <div
                className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-4 p-8 text-center"
                style={{ backgroundColor: `${brand?.accent ?? '#0A3FBF'}0F` }}
              >
                <span
                  className="grid size-20 place-items-center rounded-3xl font-display text-3xl font-bold text-white"
                  style={{ backgroundColor: brand?.accent ?? '#0A3FBF' }}
                >
                  {product.brand.charAt(0)}
                </span>
                <span className="font-display text-xl font-semibold text-charcoal/80">
                  {product.brand}
                </span>
                <span className="text-xs text-charcoal/45">Photo unavailable</span>
              </div>
            )}

            {product.badges && product.badges.length > 0 && (
              <div className="absolute left-4 top-4 flex flex-col items-start gap-1.5">
                {product.badges.map((badge) => (
                  <Badge key={badge}>{badge}</Badge>
                ))}
              </div>
            )}
          </div>

          <div className="lg:pt-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="wine">{product.brand}</Badge>
              <Badge tone="white" className="shadow-soft">
                {product.category}
              </Badge>
            </div>

            <h1 className="mt-4 text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-charcoal">
              {product.name}
            </h1>
            <p className="mt-3 max-w-lg text-base leading-relaxed text-charcoal/60">
              {product.description}
            </p>

            <div className="mt-6 rounded-2xl border border-charcoal/10 bg-white p-5 shadow-soft">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/40">
                Price
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-charcoal">
                {priceLabel(product.price)}
              </p>
              {product.price > 0 ? (
                <p className="mt-1 text-xs leading-relaxed text-charcoal/45">
                  {product.packSize ?? 'Per pack'}
                </p>
              ) : (
                askHref && (
                  <a
                    href={askHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex min-h-10 items-center rounded-full bg-accent px-4 text-xs font-semibold text-white transition-colors hover:brightness-110"
                  >
                    Ask on WhatsApp
                  </a>
                )
              )}
            </div>

            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-charcoal/70">
                  Choose a size <span className="text-flame">*</span>
                </p>
                {!size && (
                  <p className="text-xs text-flame">Please select a size to order.</p>
                )}
              </div>
              <div
                role="radiogroup"
                aria-label="Bread size"
                className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2"
              >
                {product.sizes.map((option) => {
                  const active = size?.id === option.id
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSize(option)}
                      className={`min-h-11 rounded-xl border px-3 text-sm font-semibold transition-colors ${
                        active
                          ? 'border-accent bg-accent text-white'
                          : 'border-charcoal/15 bg-white text-charcoal/60 hover:border-accent/40 hover:text-charcoal'
                      }`}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-charcoal/45">
                Prices are confirmed for the selected size when you order.
              </p>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="inline-flex h-14 shrink-0 items-center rounded-full border border-charcoal/15 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="grid h-14 w-12 place-items-center rounded-full text-charcoal/60 transition-colors hover:text-charcoal disabled:opacity-40 disabled:hover:text-charcoal/60"
                >
                  <Minus className="size-4" aria-hidden />
                </button>
                <span aria-live="polite" className="w-10 text-center text-base font-semibold text-charcoal">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.min(99, value + 1))}
                  disabled={quantity >= 99}
                  aria-label="Increase quantity"
                  className="grid h-14 w-12 place-items-center rounded-full text-charcoal/60 transition-colors hover:text-charcoal disabled:opacity-40 disabled:hover:text-charcoal/60"
                >
                  <Plus className="size-4" aria-hidden />
                </button>
              </div>
              <Button variant="wine" size="lg" onClick={handleAdd} disabled={!size} className="flex-1">
                <ShoppingBag className="size-4" aria-hidden />
                {!size ? 'Select a size' : product.price > 0 ? 'Add to cart' : 'Add as enquiry'}
              </Button>
            </div>

            {waHref ? (
              <ButtonAnchor
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                variant="ivory"
                size="lg"
                className="mt-3 w-full"
              >
                <MessageCircle className="size-4" aria-hidden />
              Order this on WhatsApp
            </ButtonAnchor>
            ) : (
              <p className="mt-3 text-center text-xs text-charcoal/45">
                Select a size to order this on WhatsApp.
              </p>
            )}

            <ul className="mt-7 space-y-3 border-t border-charcoal/10 pt-6 text-sm text-charcoal/60">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                Pick up at our bakery in Warri
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                Open Monday to Sunday, 8AM–6PM
              </li>
              <li className="flex items-start gap-2.5">
                <MessageCircle className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                Availability and pricing confirmed on WhatsApp
              </li>
            </ul>
          </div>
        </div>

        {suggestions.length > 0 && (
          <div className="mt-16">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow-gold">More from {bakery.shortName}</p>
                <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-charcoal">
                  You may also like
                </h2>
              </div>
              <Link
                to={bakeryHref('/shop')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
              >
                View all products
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {suggestions.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

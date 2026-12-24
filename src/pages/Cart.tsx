import {
  ArrowRight,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ProductThumb } from '@/components/product/ProductThumb'
import { RegionDialog } from '@/components/checkout/RegionDialog'
import { Button, ButtonLink } from '@/components/ui/Button'
import { bakery, bakeryHref, bakeryWaLink } from '@/data/bakery'
import { businessShortDisplayName } from '@/data/businesses'
import { products } from '@/data/products'
import { useSeo } from '@/hooks/useSeo'
import { formatNaira, priceLabel } from '@/lib/format'
import { cartOrderMessage } from '@/lib/order'
import type { OrderRegion } from '@/data/regions'
import { useBakeryCartStore } from '@/store/cart'

function QuantityStepper({
  quantity,
  label,
  onChange,
}: {
  quantity: number
  label: string
  onChange: (quantity: number) => void
}) {
  return (
    <div className="inline-flex items-center rounded-full border border-charcoal/15 bg-white">
      <button
        type="button"
        onClick={() => onChange(quantity - 1)}
        disabled={quantity <= 1}
        aria-label={`Decrease quantity of ${label}`}
        className="grid size-9 place-items-center rounded-full text-charcoal/60 transition-colors hover:text-charcoal disabled:opacity-40 disabled:hover:text-charcoal/60"
      >
        <Minus className="size-3.5" aria-hidden />
      </button>
      <span aria-live="polite" className="w-8 text-center text-sm font-semibold text-charcoal">
        {quantity}
      </span>
      <button
        type="button"
        onClick={() => onChange(quantity + 1)}
        disabled={quantity >= 99}
        aria-label={`Increase quantity of ${label}`}
        className="grid size-9 place-items-center rounded-full text-charcoal/60 transition-colors hover:text-charcoal disabled:opacity-40 disabled:hover:text-charcoal/60"
      >
        <Plus className="size-3.5" aria-hidden />
      </button>
    </div>
  )
}

export default function Cart() {
  useSeo({
    title: `Cart · ${bakery.name}`,
    description: `Review your ${bakery.name} enquiry list before checkout.`,
  })
  const [showRegionDialog, setShowRegionDialog] = useState(false)
  const [pendingWaKind, setPendingWaKind] = useState<'empty' | 'cart' | null>(null)
  const lines = useBakeryCartStore((state) => state.lines)
  const setQuantity = useBakeryCartStore((state) => state.setQuantity)
  const remove = useBakeryCartStore((state) => state.remove)
  const clear = useBakeryCartStore((state) => state.clear)

  const items = lines.flatMap((line) => {
    const product = products.find((item) => item.id === line.productId)
    return product ? [{ line, product }] : []
  })
  const emptyWa = bakeryWaLink('I would like to place an order.')

  const handleRegionConfirm = (region: OrderRegion) => {
    setShowRegionDialog(false)
    const message =
      pendingWaKind === 'cart'
        ? `${cartOrderMessage(lines)}\nRegion: ${region.label}`
        : `I would like to place an order.\nRegion: ${region.label}`
    const href = bakeryWaLink(message)
    if (href) window.open(href, '_blank', 'noopener,noreferrer')
    setPendingWaKind(null)
  }

  const regionDialog = (
    <RegionDialog
      open={showRegionDialog}
      onClose={() => setShowRegionDialog(false)}
      onConfirm={handleRegionConfirm}
    />
  )

  if (items.length === 0) {
    return (
      <>
        <section className="bg-ivory">
        <div className="container-x flex min-h-[65svh] items-center justify-center py-20">
          <div className="max-w-md text-center">
            <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-accent/10 text-accent">
              <ShoppingBag className="size-7" aria-hidden />
            </span>
            <p className="eyebrow-gold mt-6 justify-center">Cart</p>
            <h1 className="mt-3 font-display text-[clamp(2rem,4vw,2.8rem)] font-semibold tracking-[-0.03em] text-charcoal">
              Your cart is empty.
            </h1>
            <p className="mt-3 text-base leading-relaxed text-charcoal/55">
              Browse the range and add a few favourites. We will confirm availability,
              pack sizes and pricing with you directly.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink to={bakeryHref('/shop')} variant="wine" size="lg">
                Browse products
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              {emptyWa && (
                <Button
                  variant="ivory"
                  size="lg"
                  onClick={() => {
                    setPendingWaKind('empty')
                    setShowRegionDialog(true)
                  }}
                >
                  <MessageCircle className="size-4" aria-hidden />
                  Order on WhatsApp
                </Button>
              )}
            </div>
          </div>
        </div>
        </section>
        {regionDialog}
      </>
    )
  }

  const count = items.reduce((total, item) => total + item.line.quantity, 0)
  const hasOnRequest = items.some((item) => item.product.price === 0)
  const knownSubtotal = items.reduce(
    (total, item) =>
      total +
      (item.product.price > 0 ? item.product.price * item.line.quantity : 0),
    0,
  )
  const waHref = bakeryWaLink(cartOrderMessage(lines))

  return (
    <section className="bg-ivory">
      <div className="container-x py-10 sm:py-14">
        <nav aria-label="Breadcrumb" className="text-xs text-charcoal/45">
          <ol className="flex items-center gap-2">
            <li>
              <Link to={bakeryHref()} className="transition-colors hover:text-charcoal">
                {businessShortDisplayName(bakery)}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="font-medium text-charcoal/70">
              Cart
            </li>
          </ol>
        </nav>

        <div className="mt-6 max-w-2xl">
          <p className="eyebrow-gold">Your cart</p>
          <h1 className="mt-3 text-[clamp(2.1rem,4vw,3.2rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-charcoal">
            Review your order.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-charcoal/60">
            Adjust quantities, then continue to checkout or send your order straight to
            our team on WhatsApp.
          </p>
        </div>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.5fr_0.9fr]">
          <div>
            <ul className="space-y-4">
              {items.map(({ line, product }) => (
                <li
                  key={`${line.productId}-${line.size ?? 'unspecified'}`}
                  className="flex gap-4 rounded-3xl border border-charcoal/10 bg-white p-4 shadow-soft sm:p-5"
                >
                  <Link
                    to={bakeryHref(`/shop/${product.slug}`)}
                    className="shrink-0"
                    aria-label={`View ${product.name}`}
                  >
                    <ProductThumb
                      product={product}
                      className="h-28 w-24 sm:h-32 sm:w-28"
                      sizes="(min-width: 640px) 112px, 96px"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-charcoal/40">
                          {product.brand} · {product.category}
                        </p>
                        <h2 className="mt-1 font-display text-base font-semibold leading-snug tracking-tight text-charcoal sm:text-lg">
                          <Link
                            to={bakeryHref(`/shop/${product.slug}`)}
                            className="transition-colors hover:text-accent"
                          >
                            {product.name}
                          </Link>
                        </h2>
                        <p className="mt-1 text-sm font-semibold text-charcoal/70">
                          {priceLabel(product.price)}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-accent">
                          {line.size?.label ?? 'Size to be confirmed'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(product.id, line.size)}
                        aria-label={`Remove ${product.name} ${line.size ?? ''} from cart`}
                        className="grid size-9 shrink-0 place-items-center rounded-full text-charcoal/35 transition-colors hover:bg-flame/10 hover:text-flame"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    </div>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                      <QuantityStepper
                        quantity={line.quantity}
                        label={product.name}
                        onChange={(quantity) => setQuantity(product.id, quantity, line.size)}
                      />
                      <p className="text-xs text-charcoal/40">
                        {product.price === 0
                          ? 'Price confirmed on order'
                          : product.packSize ?? 'Per pack'}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Remove all items from your cart?')) clear()
                }}
                className="text-xs font-semibold text-charcoal/45 transition-colors hover:text-flame"
              >
                Clear cart
              </button>
              <Link
                to={bakeryHref('/shop')}
                className="text-sm font-semibold text-accent hover:underline"
              >
                Continue shopping
              </Link>
            </div>
          </div>

          <aside className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-soft lg:sticky lg:top-28">
            <h2 className="font-display text-xl font-semibold tracking-tight text-charcoal">
              Order summary
            </h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-charcoal/55">Items</dt>
                <dd className="font-medium text-charcoal">{count}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-charcoal/55">Subtotal</dt>
                <dd className="font-semibold text-charcoal">
                  {hasOnRequest ? 'On request' : formatNaira(knownSubtotal)}
                </dd>
              </div>
            </dl>

            {hasOnRequest && (
              <p className="mt-3 rounded-2xl bg-cream/60 px-4 py-3 text-xs leading-relaxed text-charcoal/55">
                Some items are priced on request. We will confirm the final total on
                WhatsApp before your order is prepared.
              </p>
            )}

            <div className="mt-6 space-y-3">
              <ButtonLink to={bakeryHref('/checkout')} variant="wine" size="lg" className="w-full">
                Proceed to checkout
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              {waHref && (
                <Button
                  variant="ivory"
                  className="w-full"
                  onClick={() => {
                    setPendingWaKind('cart')
                    setShowRegionDialog(true)
                  }}
                >
                  <MessageCircle className="size-4" aria-hidden />
                  Request on WhatsApp
                </Button>
              )}
            </div>

            <p className="mt-4 text-center text-[11px] leading-relaxed text-charcoal/40">
              Price-on-request items are enquiry lines only and cannot be paid for by
              card. Our team confirms availability and pricing with you directly.
            </p>
          </aside>
        </div>
      </div>
      {regionDialog}
    </section>
  )
}

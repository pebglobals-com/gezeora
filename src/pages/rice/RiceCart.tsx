import { useState } from 'react'
import { ArrowRight, MessageCircle, ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ProductThumb } from '@/components/product/ProductThumb'
import { RegionDialog } from '@/components/checkout/RegionDialog'
import { Button, ButtonLink } from '@/components/ui/Button'
import { QuantityStepper } from '@/components/ui/QuantityStepper'
import {
  businessDisplayName,
  businessShortDisplayName,
  regionsForBusiness,
  waHrefFor,
  type Business,
} from '@/data/businesses'
import { riceHref } from '@/data/rice'
import { riceBrandId, riceBrands } from '@/data/rice-gallery'
import type { OrderRegion } from '@/data/regions'
import { useSeo } from '@/hooks/useSeo'
import { useRiceQuoteStore } from '@/store/quote'

export function RiceCart({ business }: { business: Business }) {
  useSeo({
    title: `Cart · ${businessDisplayName(business)}`,
    description: `Review your ${businessDisplayName(business)} order before checkout.`,
  })

  const [showRegionDialog, setShowRegionDialog] = useState(false)
  const [pendingWaKind, setPendingWaKind] = useState<'empty' | 'cart' | null>(null)
  const lines = useRiceQuoteStore((state) => state.lines)
  const setQuantity = useRiceQuoteStore((state) => state.setQuantity)
  const remove = useRiceQuoteStore((state) => state.remove)
  const clear = useRiceQuoteStore((state) => state.clear)

  const items = lines.flatMap((line) => {
    const brand = riceBrands.find((item) => riceBrandId(item.image) === line.productId)
    return brand ? [{ line, brand }] : []
  })

  const cartMessage = (regionLabel: string) =>
    [
      `Hello ${businessDisplayName(business)}, I would like to place an order.`,
      '',
      'Items:',
      ...items.map(({ line, brand }) => `- ${brand.caption} x${line.quantity}`),
      '',
      `Region: ${regionLabel}`,
      '',
      'Please confirm availability and pricing.',
    ].join('\n')

  const handleRegionConfirm = (region: OrderRegion) => {
    setShowRegionDialog(false)
    const message =
      pendingWaKind === 'cart'
        ? cartMessage(region.label)
        : `Hello ${businessDisplayName(business)}, I would like to place an order.\nRegion: ${region.label}`
    const branch = regionsForBusiness(business).find(
      (entry) => entry.slug === region.id,
    )?.branch
    const href = branch ? waHrefFor(branch.whatsapp, message) : null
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
                Browse the brands and add what you need. We will confirm availability and
                pricing with you directly.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <ButtonLink to={riceHref(business, '/order')} variant="wine" size="lg">
                  Browse brands
                  <ArrowRight className="size-4" aria-hidden />
                </ButtonLink>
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
              </div>
            </div>
          </div>
        </section>
        {regionDialog}
      </>
    )
  }

  const count = items.reduce((total, item) => total + item.line.quantity, 0)

  return (
    <section className="bg-ivory">
      <div className="container-x py-10 sm:py-14">
        <nav aria-label="Breadcrumb" className="text-xs text-charcoal/45">
          <ol className="flex items-center gap-2">
            <li>
              <Link
                to={riceHref(business)}
                className="transition-colors hover:text-charcoal"
              >
                {businessShortDisplayName(business)}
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
            Adjust quantities, then continue to checkout or send your order straight to our
            team on WhatsApp.
          </p>
        </div>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.5fr_0.9fr]">
          <div>
            <ul className="space-y-4">
              {items.map(({ line, brand }) => (
                <li
                  key={line.productId}
                  className="flex gap-4 rounded-3xl border border-charcoal/10 bg-white p-4 shadow-soft sm:p-5"
                >
                  <span className="shrink-0">
                    <ProductThumb
                      product={{
                        image: brand.image,
                        name: brand.caption,
                        alt: brand.alt,
                      }}
                      className="h-28 w-24 sm:h-32 sm:w-28"
                      sizes="(min-width: 640px) 112px, 96px"
                    />
                  </span>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="mt-1 font-display text-base font-semibold leading-snug tracking-tight text-charcoal sm:text-lg">
                          {brand.caption}
                        </h2>
                        <p className="mt-1 text-sm font-semibold text-charcoal/70">
                          Price on request
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(line.productId)}
                        aria-label={`Remove ${brand.caption} from cart`}
                        className="grid size-9 shrink-0 place-items-center rounded-full text-charcoal/35 transition-colors hover:bg-flame/10 hover:text-flame"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    </div>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                      <QuantityStepper
                        value={line.quantity}
                        label={brand.caption}
                        onChange={(quantity) => setQuantity(line.productId, quantity)}
                      />
                      <p className="text-xs text-charcoal/40">Price confirmed on order</p>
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
                to={riceHref(business, '/order')}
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
                <dd className="font-semibold text-charcoal">On request</dd>
              </div>
            </dl>

            <p className="mt-3 rounded-2xl bg-cream/60 px-4 py-3 text-xs leading-relaxed text-charcoal/55">
              Prices are confirmed on WhatsApp before your order is prepared.
            </p>

            <div className="mt-6 space-y-3">
              <ButtonLink
                to={riceHref(business, '/checkout')}
                variant="wine"
                size="lg"
                className="w-full"
              >
                Proceed to checkout
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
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
            </div>
          </aside>
        </div>
      </div>
      {regionDialog}
    </section>
  )
}

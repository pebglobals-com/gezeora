import { useState } from 'react'
import { ArrowRight, ShoppingBag } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { PageHero } from '@/components/ui/PageHero'
import { QuantityStepper } from '@/components/ui/QuantityStepper'
import { SmartImage } from '@/components/ui/SmartImage'
import {
  businessDisplayName,
  businessShortDisplayName,
  type Business,
} from '@/data/businesses'
import type { GalleryImage } from '@/data/gallery'
import { riceHref } from '@/data/rice'
import { riceBrandId, riceBrands } from '@/data/rice-gallery'
import { useSeo } from '@/hooks/useSeo'
import { useRiceQuoteStore } from '@/store/quote'
import { useUIStore } from '@/store/ui'

function BrandOrderCard({ business, brand }: { business: Business; brand: GalleryImage }) {
  const [quantity, setQuantity] = useState(1)
  const add = useRiceQuoteStore((state) => state.add)
  const lines = useRiceQuoteStore((state) => state.lines)
  const showToast = useUIStore((state) => state.showToast)
  const navigate = useNavigate()
  const productId = riceBrandId(brand.image)

  const handleAdd = () => {
    add(productId, quantity)
    showToast({
      title: 'Added to cart',
      description: `${quantity} × ${brand.caption}`,
    })
  }

  const handleCheckout = () => {
    const inCart = lines.some((line) => line.productId === productId)
    if (!inCart) {
      add(productId, quantity)
    }
    navigate(riceHref(business, '/checkout'))
  }

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-charcoal/10 bg-white shadow-soft">
      <div className="relative aspect-[3/4] overflow-hidden bg-white">
        <SmartImage
          imageKey={brand.image}
          alt={brand.alt}
          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 33vw, 50vw"
          className="h-full w-full object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="font-display text-lg font-semibold leading-snug text-charcoal">
          {brand.caption || 'Rice brand'}
        </h2>
        <p className="mt-1 text-sm text-charcoal/55">Price on request</p>
        <div className="mt-4">
          <QuantityStepper
            size="sm"
            value={quantity}
            onChange={setQuantity}
            label={brand.caption || 'rice brand'}
          />
        </div>
        <Button variant="wine" size="md" onClick={handleAdd} className="mt-4 w-full">
          <ShoppingBag className="size-4" aria-hidden />
          Add to Cart
        </Button>
        <Button variant="ivory" size="md" onClick={handleCheckout} className="mt-2 w-full">
          Checkout
          <ArrowRight className="size-4" aria-hidden />
        </Button>
      </div>
    </article>
  )
}

export function RiceOrder({ business }: { business: Business }) {
  useSeo({
    title: `Place Your Order · ${businessDisplayName(business)}`,
    description: `Choose a rice brand, set the quantity and place your order with ${businessDisplayName(business)}. Prices are confirmed on WhatsApp.`,
  })

  const lines = useRiceQuoteStore((state) => state.lines)
  const count = lines.reduce((total, line) => total + line.quantity, 0)

  return (
    <>
      <PageHero
        tone="heritage"
        omitHomeCrumb
        eyebrow="Our rice range"
        title="Place Your Order"
        description="Choose a brand and quantity below. Prices are confirmed on WhatsApp before your order is prepared."
        crumbs={[
          { label: businessShortDisplayName(business), to: riceHref(business) },
          { label: 'Place Your Order' },
        ]}
      />

      <section className="section-y bg-white">
        <div className="container-x">
          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {riceBrands.map((brand) => (
              <BrandOrderCard key={brand.image} business={business} brand={brand} />
            ))}
          </div>

          {lines.length > 0 && (
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-accent/15 bg-cream/60 p-6">
              <p className="text-sm font-semibold text-charcoal">
                {count} item{count === 1 ? '' : 's'} in your cart.
              </p>
              <Link
                to={riceHref(business, '/cart')}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-white"
              >
                View cart
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

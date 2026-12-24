import { ArrowRight, PackageSearch } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, ButtonLink } from '@/components/ui/Button'
import { PageHero } from '@/components/ui/PageHero'
import { SmartImage } from '@/components/ui/SmartImage'
import { businessDisplayName, businessShortDisplayName, type Business } from '@/data/businesses'
import { riceHref } from '@/data/rice'
import { riceBrands } from '@/data/rice-gallery'
import { confirmedRiceProducts } from '@/data/rice-products'
import { useSeo } from '@/hooks/useSeo'
import { useRiceQuoteStore } from '@/store/quote'

export function RiceProducts({ business }: { business: Business }) {
  useSeo({
    title: `Our rice range · ${businessDisplayName(business)}`,
    description: `Rice brands stocked at ${businessDisplayName(business)}, with confirmed products listed when available. Request the current range and prices.`,
  })

  const add = useRiceQuoteStore((state) => state.add)
  const lines = useRiceQuoteStore((state) => state.lines)

  return (
    <>
      <PageHero
        tone="heritage"
        omitHomeCrumb
        eyebrow="Our rice range"
        title="Brands we supply."
        description="The rice brands stocked at our depot. Bag sizes and prices are confirmed on request."
        crumbs={[{ label: businessShortDisplayName(business), to: riceHref(business) }]}
      />

      <section className="section-y bg-white">
        <div className="container-x">
          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {riceBrands.map((brand) => (
              <article
                key={brand.image}
                className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-charcoal/10 bg-white shadow-soft"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-white">
                  <SmartImage
                    imageKey={brand.image}
                    alt={brand.alt}
                    sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 33vw, 50vw"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <h2 className="font-display text-base font-semibold leading-snug text-charcoal sm:text-lg">
                    {brand.caption || 'Rice brand'}
                  </h2>
                  <p className="mt-1 text-sm text-charcoal/55">Price on request</p>
                  <ButtonLink
                    to={riceHref(business, '/request-quote')}
                    variant="wine"
                    size="sm"
                    className="mt-4 w-full"
                  >
                    Request a quote
                    <ArrowRight className="size-4" aria-hidden />
                  </ButtonLink>
                </div>
              </article>
            ))}
          </div>

          {confirmedRiceProducts.length === 0 ? (
            <div className="mx-auto mt-12 max-w-3xl rounded-[2rem] border border-dashed border-accent/25 bg-cream/60 p-8 text-center sm:p-14">
              <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-accent/10 text-accent">
                <PackageSearch className="size-7" aria-hidden />
              </span>
              <h2 className="mt-6 font-display text-[clamp(1.7rem,3vw,2.4rem)] font-semibold tracking-[-0.03em] text-charcoal">
                Request our current rice range and prices.
              </h2>
              <p className="mx-auto mt-4 max-w-xl leading-relaxed text-charcoal/60">
                Bag sizes, rice types and prices are confirmed on request. Send us your
                requirements and our team will reply with the current range and pricing.
              </p>
              <ButtonLink to={riceHref(business, '/request-quote')} variant="wine" size="lg" className="mt-8">
                Request a quote
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            </div>
          ) : (
            <>
              <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {confirmedRiceProducts.map((product) => {
                  const inQuote = lines.some((line) => line.productId === product.id)
                  return (
                    <article
                      key={product.id}
                      className="flex h-full flex-col rounded-[1.75rem] border border-charcoal/10 bg-cream/50 p-6 shadow-soft"
                    >
                      <h2 className="font-display text-xl font-semibold text-charcoal">{product.name}</h2>
                      <p className="mt-2 text-sm leading-relaxed text-charcoal/60">{product.description}</p>
                      <p className="mt-4 text-sm font-semibold text-charcoal">
                        {product.price && product.price > 0
                          ? `₦${product.price.toLocaleString('en-NG')}`
                          : 'Price on request'}
                      </p>
                      {product.packSize && (
                        <p className="mt-1 text-xs text-charcoal/45">{product.packSize}</p>
                      )}
                      <Button
                        variant={inQuote ? 'ivory' : 'wine'}
                        onClick={() => add(product.id)}
                        disabled={inQuote}
                        className="mt-6 w-full"
                      >
                        {inQuote ? 'Added to quote' : 'Add to quote'}
                      </Button>
                    </article>
                  )
                })}
              </div>

              {lines.length > 0 && (
                <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-accent/15 bg-cream/60 p-6">
                  <p className="text-sm font-semibold text-charcoal">
                    {lines.length} product{lines.length === 1 ? '' : 's'} in your quote basket.
                  </p>
                  <Link
                    to={riceHref(business, '/request-quote')}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-white"
                  >
                    Continue to quote
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  )
}

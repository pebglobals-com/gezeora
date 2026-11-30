import { ArrowRight, PackageSearch } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, ButtonLink } from '@/components/ui/Button'
import { PageHero } from '@/components/ui/PageHero'
import { Reveal } from '@/components/ui/Reveal'
import type { Business } from '@/data/businesses'
import { riceHref } from '@/data/rice'
import { confirmedRiceProducts } from '@/data/rice-products'
import { useSeo } from '@/hooks/useSeo'
import { useRiceQuoteStore } from '@/store/quote'

export function RiceProducts({ business }: { business: Business }) {
  useSeo({
    title: `Our rice range · ${business.name}`,
    description: `Confirmed rice products from ${business.name}. Request the current range and prices.`,
  })

  const add = useRiceQuoteStore((state) => state.add)
  const lines = useRiceQuoteStore((state) => state.lines)

  return (
    <>
      <PageHero
        eyebrow="Our rice range"
        title="Only confirmed products are listed here."
        description="We publish details once they are verified. Everything else is available by enquiry."
        crumbs={[
          { label: 'Our businesses', to: '/businesses' },
          { label: business.shortName, to: riceHref(business) },
          { label: 'Our rice range' },
        ]}
      />

      <section className="section-y bg-white">
        <div className="container-x">
          {confirmedRiceProducts.length === 0 ? (
            <Reveal>
              <div className="mx-auto max-w-3xl rounded-[2rem] border border-dashed border-accent/25 bg-[#FFFBF3] p-8 text-center sm:p-14">
                <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-accent/10 text-accent">
                  <PackageSearch className="size-7" aria-hidden />
                </span>
                <h2 className="mt-6 font-display text-[clamp(1.7rem,3vw,2.4rem)] font-semibold tracking-[-0.03em] text-ink">
                  Request our current rice range and prices.
                </h2>
                <p className="mx-auto mt-4 max-w-xl leading-relaxed text-ink/60">
                  No rice products have been confirmed for publication yet. We will not guess at
                  types, bag sizes or prices. Send us your requirements and our team will reply
                  with the current range and pricing.
                </p>
                <ButtonLink to={riceHref(business, '/request-quote')} size="lg" className="mt-8">
                  Request a quote
                  <ArrowRight className="size-4" aria-hidden />
                </ButtonLink>
              </div>
            </Reveal>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {confirmedRiceProducts.map((product) => {
                  const inQuote = lines.some((line) => line.productId === product.id)
                  return (
                    <article
                      key={product.id}
                      className="flex h-full flex-col rounded-[1.75rem] border border-ink/5 bg-mist/60 p-6 shadow-soft"
                    >
                      <h2 className="font-display text-xl font-semibold text-ink">{product.name}</h2>
                      <p className="mt-2 text-sm leading-relaxed text-ink/60">{product.description}</p>
                      <p className="mt-4 text-sm font-semibold text-ink">
                        {product.price && product.price > 0
                          ? `₦${product.price.toLocaleString('en-NG')}`
                          : 'Price on request'}
                      </p>
                      {product.packSize && (
                        <p className="mt-1 text-xs text-ink/45">{product.packSize}</p>
                      )}
                      <Button
                        variant={inQuote ? 'secondary' : 'primary'}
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
                <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-accent/15 bg-[#FFFBF3] p-6">
                  <p className="text-sm font-semibold text-ink">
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

import { ArrowRight } from 'lucide-react'
import { QuoteForm } from '@/components/rice/QuoteForm'
import { PageHero } from '@/components/ui/PageHero'
import { businessDisplayName, businessShortDisplayName, type Business } from '@/data/businesses'
import { riceHref } from '@/data/rice'
import { useSeo } from '@/hooks/useSeo'

export function RequestQuote({ business }: { business: Business }) {
  useSeo({
    title: `Request a quote · ${businessDisplayName(business)}`,
    description: `Tell ${businessDisplayName(business)} what rice you need and receive the current range, quantities and prices.`,
  })

  return (
    <>
      <PageHero
        tone="heritage"
        omitHomeCrumb
        eyebrow="Request a quote"
        title="Tell us what you need."
        description="Build your quote basket, choose collection or delivery, and share your contact details. We will reply with the current rice range, quantities and prices."
        crumbs={[
          { label: businessShortDisplayName(business), to: riceHref(business) },
          { label: 'Request a quote' },
        ]}
      />

      <section className="section-y bg-gradient-to-b from-ivory to-white">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_0.65fr] lg:gap-14">
          <QuoteForm business={business} />

          <aside className="space-y-4">
            <div className="rounded-[1.75rem] border border-charcoal/10 bg-white p-6 shadow-soft">
              <h2 className="font-display text-lg font-semibold text-charcoal">
                Prefer to send a message?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/60">
                Use the form to tell us what you need. We will reply with the current range, prices
                and available quantities.
              </p>
              <a
                href={riceHref(business, '/contact')}
                className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent hover:underline"
              >
                See contact details
                <ArrowRight className="size-4" aria-hidden />
              </a>
            </div>

            <div className="rounded-[1.75rem] border border-charcoal/10 bg-white p-6 shadow-soft">
              <h2 className="font-display text-lg font-semibold text-charcoal">What happens next?</h2>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-charcoal/60">
                <li>1. We receive your requirements and quote reference.</li>
                <li>2. We reply with the current range, prices and quantities.</li>
                <li>3. You confirm, arrange payment, and choose collection or delivery.</li>
              </ol>
              <a
                href={riceHref(business, '/products')}
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
              >
                See confirmed products
                <ArrowRight className="size-4" aria-hidden />
              </a>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}

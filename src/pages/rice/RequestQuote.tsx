import { ArrowRight, MessageCircle } from 'lucide-react'
import { QuoteForm } from '@/components/rice/QuoteForm'
import { PageHero } from '@/components/ui/PageHero'
import type { Business } from '@/data/businesses'
import { riceHref, riceWaLink } from '@/data/rice'
import { useSeo } from '@/hooks/useSeo'

export function RequestQuote({ business }: { business: Business }) {
  useSeo({
    title: `Request a quote · ${business.name}`,
    description: `Tell ${business.name} what rice you need and receive the current range, quantities and prices.`,
  })

  return (
    <>
      <PageHero
        eyebrow="Request a quote"
        title="Tell us what you need."
        description="Build your quote basket, choose collection or delivery, and share your contact details. We will reply with the current rice range, quantities and prices."
        crumbs={[
          { label: 'Our businesses', to: '/businesses' },
          { label: business.shortName, to: riceHref(business) },
          { label: 'Request a quote' },
        ]}
      />

      <section className="section-y bg-gradient-to-b from-mist to-white">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_0.65fr] lg:gap-14">
          <QuoteForm business={business} />

          <aside className="space-y-4">
            <div className="rounded-[1.75rem] border border-ink/5 bg-white p-6 shadow-soft">
              <h2 className="font-display text-lg font-semibold text-ink">
                Prefer to talk it through?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink/60">
                Call or message the group line and ask for {business.shortName}.
              </p>
              <a
                href={riceWaLink(business, 'I would like to enquire about wholesale rice.')}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#25D366] px-5 text-sm font-semibold text-white transition-transform hover:scale-[1.02] motion-reduce:hover:scale-100"
              >
                <MessageCircle className="size-4" aria-hidden />
                Chat on WhatsApp
              </a>
            </div>

            <div className="rounded-[1.75rem] border border-ink/5 bg-white p-6 shadow-soft">
              <h2 className="font-display text-lg font-semibold text-ink">What happens next?</h2>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-ink/60">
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

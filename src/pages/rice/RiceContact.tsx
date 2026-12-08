import { ArrowRight } from 'lucide-react'
import { BusinessContactDetails } from '@/components/business/BusinessContactDetails'
import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { ButtonLink } from '@/components/ui/Button'
import { PageHero } from '@/components/ui/PageHero'
import type { Business } from '@/data/businesses'
import { riceHref } from '@/data/rice'
import { useSeo } from '@/hooks/useSeo'

export function RiceContact({ business }: { business: Business }) {
  useSeo({
    title: `Contact · ${business.name}`,
    description: `Find contact details for ${business.name} or send a wholesale rice enquiry.`,
  })

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Talk to us about wholesale rice."
        description="Use this business's own contact details where available, or send a message below."
        crumbs={[
          { label: 'Our businesses', to: '/businesses' },
          { label: business.shortName, to: riceHref(business) },
          { label: 'Contact' },
        ]}
      />

      <section className="section-y bg-white">
        <div className="container-x grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <BusinessContactDetails business={business} showMissingNote satelliteMap />
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink to={riceHref(business, '/request-quote')} size="lg">
                Request a quote
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink to={riceHref(business)} variant="secondary" size="lg">
                Back to the business
              </ButtonLink>
            </div>
          </div>
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
              Send an enquiry
            </h2>
            <p className="mt-2 text-sm text-ink/55">This form records {business.name}.</p>
            <div className="mt-5">
              <EnquiryForm businessSlug={business.slug} />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

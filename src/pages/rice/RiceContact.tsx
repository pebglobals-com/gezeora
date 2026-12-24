import { ArrowRight } from 'lucide-react'
import { BusinessContactDetails } from '@/components/business/BusinessContactDetails'
import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { ButtonLink } from '@/components/ui/Button'
import { PageHero } from '@/components/ui/PageHero'
import { businessDisplayName, businessShortDisplayName, type Business } from '@/data/businesses'
import { riceHref } from '@/data/rice'
import { useSeo } from '@/hooks/useSeo'

export function RiceContact({ business }: { business: Business }) {
  useSeo({
    title: `Contact · ${business.name}`,
    description: `Find contact details for ${businessDisplayName(business)} or send a wholesale rice enquiry.`,
  })

  return (
    <>
      <PageHero
        tone="heritage"
        omitHomeCrumb
        eyebrow="Contact"
        title="Talk to us about wholesale rice."
        description="Use this business's own contact details where available, or send a message below."
        crumbs={[
          { label: businessShortDisplayName(business), to: riceHref(business) },
          { label: 'Contact' },
        ]}
      />

      <section className="section-y bg-white">
        <div className="container-x grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <BusinessContactDetails business={business} showMissingNote satelliteMap tone="cream" />
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink to={riceHref(business, '/request-quote')} variant="wine" size="lg">
                Request a quote
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink to={riceHref(business)} variant="ivory" size="lg">
                Back to the business
              </ButtonLink>
            </div>
          </div>
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-charcoal">
              Send an enquiry
            </h2>
            <p className="mt-2 text-sm text-charcoal/55">This form records {businessDisplayName(business)}.</p>
            <div className="mt-5">
              <EnquiryForm businessSlug={business.slug} tone="heritage" />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

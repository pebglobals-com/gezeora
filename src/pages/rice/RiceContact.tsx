import { RegionChooser } from '@/components/business/RegionChooser'
import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { PageHero } from '@/components/ui/PageHero'
import { businessDisplayName, businessShortDisplayName, type Business } from '@/data/businesses'
import { riceHref } from '@/data/rice'
import { useSeo } from '@/hooks/useSeo'

export function RiceContact({ business }: { business: Business }) {
  useSeo({
    title: `Contact · ${businessDisplayName(business)}`,
    description: `Choose a region to see contact details for ${businessDisplayName(business)}, or send a general enquiry.`,
  })

  return (
    <>
      <PageHero
        tone="heritage"
        omitHomeCrumb
        eyebrow="Contact"
        title="Choose your region."
        description="Select a region to see its contact details."
        crumbs={[
          { label: businessShortDisplayName(business), to: riceHref(business) },
          { label: 'Contact' },
        ]}
      />

      <section className="section-y bg-white">
        <div className="container-x">
          <RegionChooser
            business={business}
            hrefForSlug={(slug) => riceHref(business, `/contact/${slug}`)}
          />
        </div>
      </section>

      <section className="section-y bg-ivory">
        <div className="container-x">
          <div className="mx-auto max-w-3xl">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-charcoal">
              Send an enquiry
            </h2>
            <p className="mt-2 text-sm text-charcoal/55">
              This form records {businessDisplayName(business)}.
            </p>
            <div className="mt-5">
              <EnquiryForm businessSlug={business.slug} tone="heritage" />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

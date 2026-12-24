import { RegionChooser } from '@/components/business/RegionChooser'
import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { PageHero } from '@/components/ui/PageHero'
import { bakery, bakeryHref } from '@/data/bakery'
import { businessDisplayName, businessShortDisplayName } from '@/data/businesses'
import { useSeo } from '@/hooks/useSeo'

export default function BakeryContact() {
  useSeo({
    title: `Contact · ${businessDisplayName(bakery)}`,
    description: `Choose a region to see contact details for ${businessDisplayName(bakery)}, or send a general enquiry.`,
  })

  return (
    <>
      <PageHero
        tone="heritage"
        omitHomeCrumb
        eyebrow="Contact the bakery"
        title="Choose your region."
        description="Select a region to see its contact details."
        crumbs={[
          { label: businessShortDisplayName(bakery), to: bakeryHref() },
          { label: 'Contact' },
        ]}
      />

      <section className="section-y bg-white">
        <div className="container-x">
          <RegionChooser
            business={bakery}
            hrefForSlug={(slug) => bakeryHref(`/contact/${slug}`)}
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
              This form records {businessDisplayName(bakery)}.
            </p>
            <div className="mt-5">
              <EnquiryForm businessSlug={bakery.slug} tone="heritage" />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

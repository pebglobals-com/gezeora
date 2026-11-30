import { ArrowRight } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { BusinessContactDetails } from '@/components/business/BusinessContactDetails'
import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { ButtonLink } from '@/components/ui/Button'
import { PageHero } from '@/components/ui/PageHero'
import { businessHref, getBusiness } from '@/data/businesses'
import { useSeo } from '@/hooks/useSeo'

export default function BusinessContact() {
  const { slug } = useParams()
  const business = getBusiness(slug)

  useSeo({
    title: business ? `Contact · ${business.name}` : 'Contact · Gezeora',
    description: business
      ? `Find contact details for ${business.name} or send an enquiry.`
      : 'Find contact details for Gezeora businesses.',
  })

  if (!business) return null

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={`Contact ${business.shortName}.`}
        description="Find this business's own contact details where available, or send a message below."
        crumbs={[
          { label: 'Our businesses', to: '/businesses' },
          { label: business.shortName, to: businessHref(business) },
          { label: 'Contact' },
        ]}
      />

      <section className="section-y bg-white">
        <div className="container-x grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <BusinessContactDetails business={business} showMissingNote />
            <div className="mt-6">
              <ButtonLink to={businessHref(business)} variant="secondary">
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

      <section className="bg-mist py-10">
        <div className="container-x">
          <ButtonLink to="/contact" variant="secondary">
            See all business contacts
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        </div>
      </section>
    </>
  )
}

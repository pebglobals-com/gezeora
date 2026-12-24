import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { BusinessContactDetails } from '@/components/business/BusinessContactDetails'
import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { PageHero } from '@/components/ui/PageHero'
import {
  businessDisplayName,
  businessShortDisplayName,
  regionsForBusiness,
  type Business,
} from '@/data/businesses'
import { useSeo } from '@/hooks/useSeo'
import NotFound from '@/pages/NotFound'

export function RegionContactPage({
  business,
  backHref,
  satelliteMap = false,
  tone = 'default',
}: {
  business: Business
  backHref: string
  satelliteMap?: boolean
  tone?: 'default' | 'cream'
}) {
  const { region } = useParams()
  const found = regionsForBusiness(business).find((entry) => entry.slug === region)

  useSeo({
    title: found
      ? `Contact ${found.branch.city} · ${businessDisplayName(business)}`
      : `Contact · ${businessDisplayName(business)}`,
    description: found
      ? `Contact details for our ${found.branch.city} location.`
      : `Contact details for ${businessDisplayName(business)}.`,
  })

  if (!found) return <NotFound />

  const { branch, slug } = found

  return (
    <>
      <PageHero
        tone="heritage"
        omitHomeCrumb
        eyebrow="Contact"
        title={`Contact our ${branch.city} branch.`}
        description="Find this region's contact details below."
        crumbs={[
          { label: businessShortDisplayName(business), to: backHref },
          { label: branch.city },
        ]}
      />

      <section className="section-y bg-white">
        <div className="container-x">
          <Link
            to={backHref}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-wine transition-colors hover:text-wine-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
          >
            <ArrowLeft className="size-4" aria-hidden />
            All regions
          </Link>

          <div className="mt-6 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <BusinessContactDetails
              business={business}
              showMissingNote
              satelliteMap={satelliteMap}
              tone={tone}
              onlyRegionSlug={slug}
            />
            <div>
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
        </div>
      </section>
    </>
  )
}

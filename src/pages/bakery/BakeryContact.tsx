import { ArrowRight } from 'lucide-react'
import { BusinessContactDetails } from '@/components/business/BusinessContactDetails'
import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { ButtonAnchor, ButtonLink } from '@/components/ui/Button'
import { siteUrl } from '@/lib/site'
import { PageHero } from '@/components/ui/PageHero'
import { bakery, bakeryHref, bakeryWaLink } from '@/data/bakery'
import { formatPhone } from '@/data/businesses'
import { useSeo } from '@/hooks/useSeo'

export default function BakeryContact() {
  const wa = bakeryWaLink('I would like to ask about the bakery.')
  const phone = formatPhone(bakery.contact.phone)

  useSeo({
    title: `Contact · ${bakery.name}`,
    description: `Visit or contact ${bakery.name} in Warri.${phone ? ` Phone and WhatsApp ${phone}.` : ''}${bakery.contact.hours ? ` Hours: ${bakery.contact.hours}.` : ''}`,
  })

  return (
    <>
      <PageHero
        eyebrow="Contact the bakery"
        title="Come and see us in Warri."
        description="Find this business's own address, phone, WhatsApp and hours below."
        crumbs={[
          { label: bakery.shortName, to: bakeryHref() },
          { label: 'Contact' },
        ]}
      />

      <section className="section-y bg-white">
        <div className="container-x grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <BusinessContactDetails business={bakery} showMissingNote />
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink to={bakeryHref()}>Back to the bakery</ButtonLink>
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center rounded-full border border-accent/20 px-6 text-sm font-semibold text-accent transition-colors hover:bg-accent/5"
                >
                  Message the bakery
                </a>
              )}
            </div>
          </div>
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
              Send an enquiry
            </h2>
            <p className="mt-2 text-sm text-ink/55">This form records {bakery.name}.</p>
            <div className="mt-5">
              <EnquiryForm businessSlug={bakery.slug} />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-mist py-10">
        <div className="container-x">
          <ButtonAnchor href={siteUrl('group', '/contact')} variant="secondary">
            See all business contacts
            <ArrowRight className="size-4" aria-hidden />
          </ButtonAnchor>
        </div>
      </section>
    </>
  )
}

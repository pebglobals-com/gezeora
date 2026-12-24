import { ArrowRight } from 'lucide-react'
import { BusinessContactCard } from '@/components/business/BusinessContactCard'
import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { PageHero } from '@/components/ui/PageHero'
import { businesses } from '@/data/businesses'
import { group } from '@/data/group'
import { siteUrl } from '@/lib/site'
import { useSeo } from '@/hooks/useSeo'

export default function Contact() {
  useSeo({
    title: `Contact us · ${group.name}`,
    description: `Find contact details for each ${group.name} business across Nigeria, or send a general enquiry.`,
  })

  return (
    <>
      <PageHero
        eyebrow="Contact Gezeora"
        title="Find the right business."
        description="Choose a business below to see its own contact details, or send a general enquiry and we will direct your message."
        crumbs={[{ label: 'Contact' }]}
      />

      <section className="section-y bg-white">
        <div className="container-x">
          <h2 className="text-center font-display text-2xl font-semibold tracking-tight text-ink">
            Business directory
          </h2>
          <div className="mx-auto mt-8 grid max-w-4xl gap-5 sm:grid-cols-2">
            {businesses.map((business) => (
              <BusinessContactCard key={business.slug} business={business} />
            ))}
          </div>
        </div>
      </section>

      <section className="section-y bg-mist">
        <div className="container-x grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
          <div>
            <p className="eyebrow">General enquiry</p>
            <h2 className="mt-4 text-[clamp(2rem,3.5vw,2.8rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-ink">
              Not sure who to contact?
            </h2>
            <p className="mt-4 max-w-md leading-relaxed text-ink/60">
              Send a general message to Gezeora Group below. For a specific business, use its own
              contact page instead.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              {businesses.map((business) => {
                const isBakery = business.slug === 'big-dad-bakery-warri'
                return (
                  <a
                    key={business.slug}
                    href={siteUrl(isBakery ? 'bakery' : 'rice', '/contact')}
                    className={`inline-flex min-h-14 flex-1 items-center justify-center gap-2 rounded-full px-7 text-center text-base font-bold leading-snug shadow-soft transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wine focus-visible:ring-offset-2 focus-visible:ring-offset-mist motion-reduce:transition-none ${
                      isBakery
                        ? 'bg-wine text-ivory shadow-[0_10px_30px_-12px_rgba(94,18,36,0.55)] hover:bg-wine-800'
                        : 'bg-gold text-charcoal shadow-[0_10px_30px_-12px_rgba(122,90,36,0.6)] hover:bg-gold-light'
                    }`}
                  >
                    {isBakery ? 'Contact Bakery And Confectioneries' : 'Contact Rice Depot'}
                    <ArrowRight className="size-5" aria-hidden />
                  </a>
                )
              })}
            </div>
            <p className="mt-4 text-sm text-ink/60">
              Prefer email?{' '}
              <a
                href={`mailto:${group.email}`}
                className="font-semibold text-accent hover:underline"
              >
                {group.email}
              </a>
            </p>
          </div>
          <EnquiryForm general />
        </div>
      </section>
    </>
  )
}

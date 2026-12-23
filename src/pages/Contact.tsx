import { useState } from 'react'
import { BusinessContactCard } from '@/components/business/BusinessContactCard'
import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { PageHero } from '@/components/ui/PageHero'
import { ButtonAnchor } from '@/components/ui/Button'
import { businesses, type BusinessCity } from '@/data/businesses'
import { group } from '@/data/group'
import { siteUrl } from '@/lib/site'
import { useSeo } from '@/hooks/useSeo'

type Filter = 'All' | BusinessCity
const filters: Filter[] = ['All', 'Warri']

function groupTitle(filter: Filter) {
  if (filter === 'All') return 'All businesses'
  return `${filter} businesses`
}

export default function Contact() {
  const [filter, setFilter] = useState<Filter>('All')

  useSeo({
    title: `Contact us · ${group.name}`,
    description: `Find contact details for each ${group.name} business across Nigeria, or send a general enquiry.`,
  })

  const visible = filter === 'All'
    ? businesses.filter((business) => business.city)
    : businesses.filter((business) => business.city === filter)
  const unlocated = filter === 'All' ? businesses.filter((business) => !business.city) : []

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
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
              Business directory
            </h2>
            <div
              role="group"
              aria-label="Filter businesses by city"
              className="inline-flex flex-wrap gap-2 rounded-full bg-mist p-1"
            >
              {filters.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setFilter(option)}
                  aria-pressed={filter === option}
                  className={`min-h-10 rounded-full px-4 text-sm font-semibold transition-colors ${
                    filter === option
                      ? 'bg-white text-ink shadow-soft'
                      : 'text-ink/55 hover:text-ink'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <h3 className="mt-10 text-xs font-bold uppercase tracking-[0.18em] text-ink/45">
            {groupTitle(filter)}
          </h3>
          {visible.length > 0 ? (
            <div className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {visible.map((business, index) => (
                <BusinessContactCard key={business.slug} business={business} index={index} />
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-2xl border border-dashed border-ink/15 bg-mist/40 p-8 text-center text-sm text-ink/60">
              No businesses are listed for this city yet.
            </p>
          )}

          {unlocated.length > 0 && (
            <div className="mt-12">
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-ink/45">
                Location to be announced
              </h3>
              <div className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {unlocated.map((business, index) => (
                  <BusinessContactCard key={business.slug} business={business} index={index} />
                ))}
              </div>
            </div>
          )}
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
            <div className="mt-6 flex flex-col items-start gap-3">
              {businesses.map((business) => (
                <ButtonAnchor
                  key={business.slug}
                  href={siteUrl(
                    business.slug === 'big-dad-bakery-warri' ? 'bakery' : 'rice',
                    '/contact',
                  )}
                  variant="secondary"
                >
                  Contact {business.shortName}
                </ButtonAnchor>
              ))}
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

import { ArrowLeft, ArrowRight, Clock3 } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ButtonAnchor, ButtonLink } from '@/components/ui/Button'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { BusinessIconMark } from '@/components/ui/BusinessIcon'
import { DesignedVisual } from '@/components/ui/DesignedVisual'
import { businessFromPath, getBusiness } from '@/data/businesses'
import { group, waLink } from '@/data/group'
import { useSeo } from '@/hooks/useSeo'

export default function ComingSoon() {
  const { slug } = useParams()
  const business = getBusiness(slug)
  const { pathname } = useLocation()
  const activeBusiness = businessFromPath(pathname) ?? business

  useSeo({
    title: business ? `${business.name} — Coming Soon` : 'Coming Soon · Gezeora',
    description: business
      ? `${business.name} is part of the Gezeora family. Details and online services will be available here soon.`
      : 'A Gezeora business coming soon.',
  })

  if (!business) return null

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-white to-mist">
        <div className="container-x py-12 sm:py-16">
          <Breadcrumbs
            items={[{ label: 'Our businesses', to: '/businesses' }, { label: business.shortName }]}
          />
          <div className="mt-12 grid items-center gap-12 lg:grid-cols-[1fr_0.95fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-ink/[0.06] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ink/60">
                <Clock3 className="size-3.5" aria-hidden />
                Coming Soon
              </span>
              <p className="eyebrow mt-7">{business.category}</p>
              <h1 className="mt-4 text-[clamp(2.4rem,5vw,4.2rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-ink">
                {business.name}
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/60">
                {business.tagline}
              </p>
              <p className="mt-4 max-w-xl leading-relaxed text-ink/60">
                This business is being prepared. Details and online services will appear here when
                they are ready.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink to="/businesses" variant="primary" size="lg">
                  <ArrowLeft className="size-4" aria-hidden />
                  All businesses
                </ButtonLink>
                <ButtonAnchor
                  href={waLink('Hello Gezeora, I would like to ask about a business that is coming soon.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="secondary"
                  size="lg"
                >
                  Ask us a question
                  <ArrowRight className="size-4" aria-hidden />
                </ButtonAnchor>
              </div>
            </div>

            <div className="relative">
              <DesignedVisual
                business={business}
                className="aspect-[4/3] w-full rounded-[2rem] shadow-lifted"
                showPhoto={false}
                label={business.category}
              />
              <div className="absolute -bottom-5 left-5 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/95 p-4 shadow-lifted backdrop-blur">
                <span
                  className="grid size-11 place-items-center rounded-xl text-white"
                  style={{ backgroundColor: business.accent.primary }}
                >
                  <BusinessIconMark name={business.icon} className="size-5" />
                </span>
                <div>
                  <p className="font-display text-sm font-semibold text-ink">{business.shortName}</p>
                  <p className="text-xs text-ink/50">
                    {business.city ?? 'Location to be announced'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-y bg-white">
        <div className="container-x grid gap-6 sm:grid-cols-3">
          {[
            {
              title: 'Part of Gezeora',
              body: `${business.name} is one of the six businesses in the Gezeora family.`,
            },
            {
              title: 'Details when ready',
              body: 'We will publish real contact details and services here when they are available.',
            },
            {
              title: 'Talk to the group',
              body: `In the meantime, reach the group on ${group.contact.phoneDisplay}.`,
            },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-ink/5 bg-mist/60 p-6">
              <h2 className="font-display text-lg font-semibold text-ink">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink/60">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {activeBusiness && (
        <div className="container-x pb-12 text-center">
          <Link
            to="/businesses"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent hover:underline"
          >
            Browse every Gezeora business
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      )}
    </>
  )
}

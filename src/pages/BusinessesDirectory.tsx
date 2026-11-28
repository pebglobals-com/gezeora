import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BusinessIconMark } from '@/components/ui/BusinessIcon'
import { ButtonLink } from '@/components/ui/Button'
import { DesignedVisual } from '@/components/ui/DesignedVisual'
import { PageHero } from '@/components/ui/PageHero'
import {
  businessCategories,
  businessCities,
  businessHref,
  businesses,
  type Business,
  type BusinessCategory,
  type BusinessCity,
} from '@/data/businesses'
import { useSeo } from '@/hooks/useSeo'
import { easeOut } from '@/lib/motion'
import { cn } from '@/lib/utils'

function howToOrder(business: Business) {
  if (business.status === 'coming-soon') return 'Opening soon'
  return business.hasOnlineStore ? 'Online order or WhatsApp' : 'Request a quote'
}

const chip =
  'min-h-11 rounded-full px-4 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'

export default function BusinessesDirectory() {
  useSeo({
    title: `Our businesses · Gezeora Commercial Enterprises Nigeria`,
    description:
      'Explore all six Gezeora businesses across bakery, rice wholesale, fishery and haulage in Warri and Port Harcourt.',
  })

  const [sector, setSector] = useState<BusinessCategory | 'All'>('All')
  const [city, setCity] = useState<BusinessCity | 'All'>('All')

  const visible = businesses.filter(
    (business) =>
      (sector === 'All' || business.category === sector) &&
      (city === 'All' || business.city === city),
  )

  return (
    <>
      <PageHero
        eyebrow="Our businesses"
        title="The full Gezeora directory."
        description="Six businesses, four sectors, two cities. Filter to find the right one for you."
        crumbs={[{ label: 'Our businesses' }]}
      />

      <section className="section-y bg-mist">
        <div className="container-x">
          <div className="flex flex-wrap gap-5">
            <div role="group" aria-label="Filter by sector" className="flex flex-wrap gap-2">
              {(['All', ...businessCategories] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setSector(item)}
                  aria-pressed={sector === item}
                  className={cn(
                    chip,
                    sector === item
                      ? 'bg-accent text-white'
                      : 'border border-ink/10 bg-white text-ink/60 hover:text-ink',
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
            <div role="group" aria-label="Filter by city" className="flex flex-wrap gap-2">
              {(['All', ...businessCities] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCity(item)}
                  aria-pressed={city === item}
                  className={cn(
                    chip,
                    city === item ? 'bg-ink text-white' : 'border border-ink/10 bg-white text-ink/60 hover:text-ink',
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <motion.div layout className="mt-9 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {visible.map((business, index) => (
                <motion.article
                  layout
                  key={business.slug}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: easeOut, delay: index * 0.03 }}
                  className="flex flex-col overflow-hidden rounded-[1.75rem] border border-ink/5 bg-white shadow-card"
                >
                  <DesignedVisual business={business} className="aspect-[16/9] w-full" label={business.category} />
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
                        <BusinessIconMark name={business.icon} className="size-4" />
                        {business.category}
                      </span>
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide',
                          business.status === 'live'
                            ? 'bg-accent/10 text-accent'
                            : 'bg-ink/[0.06] text-ink/50',
                        )}
                      >
                        {business.status === 'live' ? 'Live' : 'Coming Soon'}
                      </span>
                    </div>
                    <h2 className="mt-3 font-display text-xl font-semibold leading-tight tracking-tight text-ink">
                      {business.name}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink/55">{business.tagline}</p>

                    <dl className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-mist/70 p-4 text-xs">
                      <div>
                        <dt className="text-ink/45">City</dt>
                        <dd className="mt-1 flex items-center gap-1 font-semibold text-ink/75">
                          {business.city ? (
                            <>
                              <MapPin className="size-3.5" aria-hidden />
                              {business.city}
                            </>
                          ) : (
                            'To be announced'
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-ink/45">How to order</dt>
                        <dd className="mt-1 font-semibold text-ink/75">{howToOrder(business)}</dd>
                      </div>
                    </dl>

                    <Link
                      to={businessHref(business)}
                      className="mt-5 inline-flex min-h-11 items-center gap-2 self-start rounded-full bg-ink px-4 text-sm font-semibold text-white transition-colors hover:bg-accent"
                    >
                      {business.status === 'live' ? 'Visit Business' : 'Learn more'}
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>

          {visible.length === 0 && (
            <p className="mt-10 rounded-2xl bg-white p-8 text-center text-sm text-ink/55">
              No businesses match those filters. Try another sector or city.
            </p>
          )}

          <div className="mt-12 text-center">
            <ButtonLink to="/contact" variant="secondary">
              Not sure which business you need? Contact us
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  )
}

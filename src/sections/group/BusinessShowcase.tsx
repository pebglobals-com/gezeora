import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ButtonLink } from '@/components/ui/Button'
import { DesignedVisual } from '@/components/ui/DesignedVisual'
import { SectionHeading } from '@/components/ui/SectionHeading'
import {
  businessCategories,
  businessCities,
  businessHref,
  businesses,
  type BusinessCategory,
  type BusinessCity,
} from '@/data/businesses'
import { sectionVisuals } from '@/data/section-visuals'
import { showIllustrativeLabels, stockPhotos } from '@/data/stock-photos'
import { easeOut } from '@/lib/motion'
import { cn } from '@/lib/utils'

type SectorFilter = BusinessCategory | 'All'
type CityFilter = BusinessCity | 'All'

const chip =
  'min-h-11 rounded-full px-4 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark'

export function BusinessShowcase() {
  const [sector, setSector] = useState<SectorFilter>('All')
  const [city, setCity] = useState<CityFilter>('All')

  const visible = businesses.filter(
    (business) =>
      (sector === 'All' || business.category === sector) &&
      (city === 'All' || business.city === city),
  )

  return (
    <section className="section-y bg-cream" id="businesses">
      <div className="container-x">
        <SectionHeading
          tone="heritage"
          eyebrow="Our businesses"
          title="Six businesses. One Gezeora family."
          description="Explore what we do across bakery, rice sales, fishery and haulage."
          action={
            <ButtonLink to="/businesses" variant="ivory">
              Full directory
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          }
        />

        <div className="mt-9 flex flex-wrap gap-5">
          <div role="group" aria-label="Filter by sector" className="flex flex-wrap gap-2">
            {(['All', ...businessCategories] as SectorFilter[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSector(item)}
                aria-pressed={sector === item}
                className={cn(
                  chip,
                  sector === item
                    ? 'bg-wine text-ivory shadow-soft'
                    : 'border border-charcoal/15 bg-white text-charcoal/65 hover:text-charcoal',
                )}
              >
                {item}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Filter by city" className="flex flex-wrap gap-2">
            {(['All', ...businessCities] as CityFilter[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCity(item)}
                aria-pressed={city === item}
                className={cn(
                  chip,
                  city === item
                    ? 'bg-charcoal text-ivory'
                    : 'border border-charcoal/15 bg-white text-charcoal/65 hover:text-charcoal',
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <motion.div layout className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((business, index) => (
              <motion.article
                layout
                key={business.slug}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4, ease: easeOut, delay: index * 0.03 }}
                className={cn(
                  'group overflow-hidden rounded-[1.75rem] border border-charcoal/10 bg-white shadow-card transition-shadow hover:shadow-lifted',
                  index === 0 && sector === 'All' && city === 'All' && 'lg:col-span-2',
                )}
              >
                <div className="relative">
                  {stockPhotos[business.slug] ? (
                    <div
                      className={cn(
                        'relative overflow-hidden bg-charcoal',
                        index === 0 && sector === 'All' && city === 'All'
                          ? 'aspect-[21/9]'
                          : 'aspect-[16/10]',
                      )}
                    >
                      <img
                        src={stockPhotos[business.slug].src}
                        alt={stockPhotos[business.slug].alt}
                        width={stockPhotos[business.slug].width}
                        height={stockPhotos[business.slug].height}
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover"
                      />
                      <div
                        aria-hidden
                        className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-transparent to-transparent"
                      />
                      {showIllustrativeLabels && (
                        <span className="absolute bottom-3 right-3 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-semibold text-ink/70 backdrop-blur">
                          Illustrative image
                        </span>
                      )}
                    </div>
                  ) : (
                    <DesignedVisual
                      business={business}
                      className={cn(
                        'w-full',
                        index === 0 && sector === 'All' && city === 'All'
                          ? 'aspect-[21/9]'
                          : 'aspect-[16/10]',
                      )}
                      label={business.category}
                    />
                  )}
                  <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink backdrop-blur">
                    {business.status === 'live' ? 'Live now' : 'Coming Soon'}
                  </span>
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-2 text-xs font-semibold text-gold-dark">
                    {sectionVisuals.businessCards.categoryReplacement === 'dot' && (
                      <span className="size-1.5 rounded-full bg-gold" aria-hidden />
                    )}
                    {business.category}
                    {business.city && (
                      <span className="inline-flex items-center gap-1 text-ink/45">
                        <MapPin className="size-3.5" aria-hidden />
                        {business.city}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-xl font-semibold leading-tight tracking-tight text-charcoal">
                    {business.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/60">{business.tagline}</p>

                  <Link
                    to={businessHref(business)}
                    className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-wine px-4 text-sm font-semibold text-ivory transition-colors hover:bg-wine-800"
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
          <p className="mt-10 rounded-2xl border border-charcoal/10 bg-white p-8 text-center text-sm text-charcoal/60">
            No businesses match those filters. Try a different sector or city.
          </p>
        )}
      </div>
    </section>
  )
}

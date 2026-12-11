import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { SmartImage } from '@/components/ui/SmartImage'
import { businessHref, businesses, type BusinessPillar } from '@/data/businesses'
import { group } from '@/data/group'
import { sectionVisuals } from '@/data/section-visuals'
import { easeOut, viewportOnce } from '@/lib/motion'
import { cn } from '@/lib/utils'

const pillars: { id: BusinessPillar; title: string; body: string }[] = [
  {
    id: 'baking',
    title: 'Baking and Confectioneries',
    body: 'Bread and baked products under the Big Dad, D-Boss, Gezeora, 12 Hours and Rich Dad brands.',
  },
  {
    id: 'trading',
    title: 'Trading',
    body: 'Wholesale trading, including our rice sales depots in Warri and Port Harcourt.',
  },
  {
    id: 'agriculture',
    title: 'Agricultural Products',
    body: 'Agricultural products, including our fishery.',
  },
  {
    id: 'services',
    title: 'Services',
    body: 'Haulage and related services.',
  },
]

export function WhatWeDo({ tone = 'mist' }: { tone?: 'white' | 'mist' }) {
  return (
    <section id="what-we-do" className={cn('section-y', tone === 'white' ? 'bg-white' : 'bg-ivory')}>
      <div className="container-x">
        <SectionHeading
          tone="heritage"
          eyebrow="What we do"
          title="Four areas of work across the group."
          description={group.natureOfBusiness}
        />

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {pillars.map((pillar, index) => {
            const visual = sectionVisuals.whatWeDo[pillar.id]
            const related = businesses.filter((business) => business.pillar === pillar.id)

            return (
              <motion.article
                key={pillar.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4 }}
                viewport={viewportOnce}
                transition={{ duration: 0.6, ease: easeOut, delay: index * 0.08 }}
                className="flex h-full flex-col rounded-3xl border border-wine/10 bg-white p-7 shadow-soft transition-shadow hover:shadow-lifted motion-reduce:transform-none motion-reduce:transition-none"
              >
                {visual.kind === 'smartImage' ? (
                  <SmartImage
                    imageKey={visual.imageKey}
                    alt={visual.alt}
                    sizes={visual.sizes}
                    className="size-16 rounded-2xl object-cover"
                  />
                ) : (
                  <img
                    src={visual.src}
                    alt={visual.alt}
                    width={visual.width}
                    height={visual.height}
                    loading="lazy"
                    decoding="async"
                    className="size-16 rounded-2xl object-cover"
                  />
                )}
                <h3 className="mt-5 font-display text-xl font-semibold tracking-tight text-charcoal">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/65">{pillar.body}</p>

                <ul className="mt-5 space-y-2">
                  {related.map((business) => (
                    <li key={business.slug}>
                      <Link
                        to={businessHref(business)}
                        className="group flex min-h-11 items-center justify-between gap-3 rounded-xl border border-wine/10 bg-ivory/60 px-4 text-sm font-semibold text-charcoal/75 transition-colors hover:border-gold/40 hover:bg-white hover:text-wine"
                      >
                        <span className="flex flex-wrap items-center gap-2">
                          {business.shortName}
                          {business.status === 'coming-soon' && (
                            <span className="rounded-full bg-sun/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#946000]">
                              Coming Soon
                            </span>
                          )}
                        </span>
                        <ArrowRight
                          className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                          aria-hidden
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

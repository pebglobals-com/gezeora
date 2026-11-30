import { motion } from 'framer-motion'
import { ArrowRight, Sprout, Store, Truck, Wheat, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { businessHref, businesses } from '@/data/businesses'
import { group } from '@/data/group'
import { easeOut, viewportOnce } from '@/lib/motion'
import { cn } from '@/lib/utils'

const pillars: { title: string; body: string; icon: LucideIcon; slugs: string[] }[] = [
  {
    title: 'Baking and Confectioneries',
    body: 'Bread and baked products under the Big Dad, D-Boss and Gezeora brands.',
    icon: Wheat,
    slugs: ['big-dad-bakery-warri', 'big-dad-bakery-port-harcourt'],
  },
  {
    title: 'Trading',
    body: 'Wholesale trading, including our rice wholesale businesses in Warri and Port Harcourt.',
    icon: Store,
    slugs: ['rice-wholesale-warri', 'rice-wholesale-port-harcourt'],
  },
  {
    title: 'Agricultural Products',
    body: 'Agricultural products, including rice and our fishery.',
    icon: Sprout,
    slugs: ['rice-wholesale-warri', 'rice-wholesale-port-harcourt', 'fishery'],
  },
  {
    title: 'Services',
    body: 'Haulage and related services.',
    icon: Truck,
    slugs: ['haulage'],
  },
]

export function WhatWeDo({ tone = 'mist' }: { tone?: 'white' | 'mist' }) {
  return (
    <section id="what-we-do" className={cn('section-y', tone === 'white' ? 'bg-white' : 'bg-mist')}>
      <div className="container-x">
        <SectionHeading
          eyebrow="What we do"
          title="Four areas of work across the group."
          description={group.natureOfBusiness}
        />

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {pillars.map((pillar, index) => {
            const Icon = pillar.icon
            const related = pillar.slugs.flatMap((slug) =>
              businesses.filter((business) => business.slug === slug),
            )

            return (
              <motion.article
                key={pillar.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4 }}
                viewport={viewportOnce}
                transition={{ duration: 0.6, ease: easeOut, delay: index * 0.08 }}
                className="flex h-full flex-col rounded-3xl border border-ink/5 bg-white p-7 shadow-soft transition-shadow hover:shadow-lifted motion-reduce:transform-none motion-reduce:transition-none"
              >
                <span className="grid size-12 place-items-center rounded-2xl bg-accent/10 text-accent">
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className="mt-5 font-display text-xl font-semibold tracking-tight text-ink">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/60">{pillar.body}</p>

                <ul className="mt-5 space-y-2">
                  {related.map((business) => (
                    <li key={business.slug}>
                      <Link
                        to={businessHref(business)}
                        className="group flex min-h-11 items-center justify-between gap-3 rounded-xl border border-ink/5 bg-mist/60 px-4 text-sm font-semibold text-ink/70 transition-colors hover:border-accent/20 hover:bg-white hover:text-accent"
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

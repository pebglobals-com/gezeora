import { motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { ButtonLink } from '@/components/ui/Button'
import { PageHero } from '@/components/ui/PageHero'
import { group, values, type ValueIconName } from '@/data/group'
import { getBusiness, businessHref } from '@/data/businesses'
import { useSeo } from '@/hooks/useSeo'
import { viewportOnce } from '@/lib/motion'
import { cn } from '@/lib/utils'

const icons: Record<ValueIconName, LucideIcon> = {
  shield: ShieldCheck,
  lightbulb: Lightbulb,
  sparkles: Sparkles,
  heart: Heart,
  users: Users,
}

export default function Values() {
  useSeo({
    title: `Our values · ${group.name}`,
    description:
      'Integrity, Innovative, Cleanliness, Ownership and Team Work — the five values that guide Gezeora Commercial Enterprises Nigeria.',
  })

  const location = useLocation()
  const fromSlug = (location.state as { fromBusiness?: string } | null)?.fromBusiness
  const fromBusiness = fromSlug ? getBusiness(fromSlug) : undefined

  return (
    <>
      <PageHero
        eyebrow="Our values"
        title="Respect and Quality, every day."
        description="Five values shape the way Gezeora works, produces food products and serves customers."
        crumbs={[{ label: 'Our values' }]}
      >
        {fromBusiness && (
          <Link
            to={businessHref(fromBusiness)}
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-accent/20 px-4 text-sm font-semibold text-accent hover:bg-accent/5"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back to {fromBusiness.name}
          </Link>
        )}
      </PageHero>

      <section className="bg-white py-8 sm:py-12">
        <div className="container-x">
          <div className="flex flex-wrap gap-2">
            {values.map((value) => (
              <a
                key={value.title}
                href={`#value-${value.title.toLowerCase().replace(/\s+/g, '-')}`}
                className="min-h-11 rounded-full border border-ink/10 bg-mist/60 px-4 py-2 text-xs font-semibold text-ink/65 transition-colors hover:border-accent/30 hover:text-accent"
              >
                {value.title}
              </a>
            ))}
          </div>
        </div>
      </section>

      {values.map((value, index) => {
        const Icon = icons[value.icon]
        return (
          <section
            key={value.title}
            id={`value-${value.title.toLowerCase().replace(/\s+/g, '-')}`}
            className={cn('section-y', index % 2 === 0 ? 'bg-mist' : 'bg-white')}
          >
            <div className="container-x grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
              <motion.div
                initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={viewportOnce}
                transition={{ duration: 0.7 }}
                className="relative"
              >
                <span
                  aria-hidden
                  className="font-display text-[clamp(7rem,16vw,12rem)] font-semibold leading-none text-accent/[0.07]"
                >
                  0{index + 1}
                </span>
                <div className="relative -mt-10 grid size-28 place-items-center rounded-[2rem] bg-accent text-white shadow-lifted">
                  <Icon className="size-12" aria-hidden />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewportOnce}
                transition={{ duration: 0.7, delay: 0.1 }}
              >
                <h2 className="text-[clamp(2rem,4vw,3.2rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink">
                  {value.title}
                </h2>
                <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink/65">
                  {value.meaning}
                </p>
                <div className="mt-7 rounded-2xl border border-accent/10 bg-white p-6 shadow-soft">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
                    What this means for our customers
                  </p>
                  <p className="mt-2 leading-relaxed text-ink/65">{value.forCustomers}</p>
                </div>
              </motion.div>
            </div>
          </section>
        )
      })}

      <section className="section-y bg-ink text-white">
        <div className="container-x flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div>
            <p className="eyebrow eyebrow-light">Keep exploring</p>
            <h2 className="mt-4 max-w-2xl text-[clamp(2rem,3.8vw,3rem)] font-semibold leading-[1.06] tracking-[-0.03em]">
              See how our values show up across the group.
            </h2>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/businesses" variant="white" size="lg">
              Explore businesses
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink to="/about" variant="outlineLight" size="lg">
              About Gezeora
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  )
}

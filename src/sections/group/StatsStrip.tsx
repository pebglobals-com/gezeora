import { motion } from 'framer-motion'
import { Counter } from '@/components/ui/Counter'
import { businesses } from '@/data/businesses'
import { products } from '@/data/products'
import { fadeUp, stagger, viewportOnce } from '@/lib/motion'

type Stat =
  | { value: number; label: string; detail: string }
  | { text: string; label: string; detail: string }

// Only derived, verifiable facts from repo data (see Phase 3 decision):
// business count, operating cities, and bakery product count.
const cities = [...new Set(businesses.map((business) => business.city).filter(Boolean))]

const stats: Stat[] = [
  {
    value: businesses.length,
    label: 'Businesses',
    detail: businesses.map((business) => business.shortName).join(' · '),
  },
  {
    text: cities.join(', '),
    label: cities.length === 1 ? 'City' : 'Cities',
    detail: 'Delta State, Nigeria',
  },
  {
    value: products.length,
    label: 'Bakery products',
    detail: 'From the Warri bakery range',
  },
]

export function StatsStrip() {
  return (
    <section className="relative overflow-hidden bg-charcoal py-14 text-ivory lg:py-16">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid-soft opacity-40" />
      <div className="container-x relative">
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="grid gap-10 sm:grid-cols-3 sm:gap-6"
        >
          {stats.map((stat) => (
            <motion.div
              key={stat.label}
              variants={fadeUp}
              className="text-center sm:border-r sm:border-white/10 sm:last:border-0"
            >
              <p
                className={`font-display font-semibold leading-none tracking-[-0.04em] ${
                  'value' in stat
                    ? 'text-[clamp(3.5rem,8vw,5rem)]'
                    : 'text-[clamp(2rem,5vw,3.5rem)]'
                }`}
              >
                {'value' in stat ? <Counter value={stat.value} /> : stat.text}
              </p>
              <p className="mt-3 text-sm font-semibold uppercase tracking-[0.18em] text-gold-light">
                {stat.label}
              </p>
              <p className="mt-2 text-sm text-ivory/60">{stat.detail}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

import { motion } from 'framer-motion'
import { Counter } from '@/components/ui/Counter'
import { fadeUp, stagger, viewportOnce } from '@/lib/motion'

const stats = [
  { value: 6, label: 'Businesses', detail: 'Across the Gezeora family' },
  { value: 2, label: 'Cities', detail: 'Warri and Port Harcourt' },
  { value: 4, label: 'Sectors', detail: 'Bakery, rice, fishery, haulage' },
]

export function StatsStrip() {
  return (
    <section className="relative overflow-hidden bg-ink py-16 text-white lg:py-20">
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
              <p className="font-display text-[clamp(3.5rem,8vw,5.5rem)] font-semibold leading-none tracking-[-0.04em]">
                <Counter value={stat.value} />
              </p>
              <p className="mt-3 text-sm font-semibold uppercase tracking-[0.18em] text-aqua">
                {stat.label}
              </p>
              <p className="mt-2 text-sm text-white/50">{stat.detail}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

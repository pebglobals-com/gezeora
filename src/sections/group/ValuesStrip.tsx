import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ButtonLink } from '@/components/ui/Button'
import { values } from '@/data/group'
import { sectionVisuals } from '@/data/section-visuals'
import { fadeUp, stagger, viewportOnce } from '@/lib/motion'
import { cn } from '@/lib/utils'

export function ValuesStrip() {
  return (
    <section className="section-y relative overflow-hidden bg-wine">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid-soft opacity-20" />
      <div className="container-x relative">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow-gold eyebrow-gold-light">Our values</p>
            <h2 className="mt-3 max-w-xl text-[clamp(1.9rem,3.6vw,3rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-ivory">
              Five values we work by.
            </h2>
          </div>
          <ButtonLink to="/values" variant="ivory">
            Read our values
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        </div>

        <motion.ul
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          {values.map((value, index) => (
            <motion.li
              key={value.title}
              variants={fadeUp}
              className={cn(
                'group rounded-2xl border border-gold/25 bg-wine-800/60 p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-gold/50 hover:shadow-card motion-reduce:transition-none motion-reduce:hover:translate-y-0',
                'border-t border-t-gold',
              )}
            >
              <span className="text-[11px] font-semibold text-gold-light">
                {sectionVisuals.values.numberedLabels[index]}
              </span>
              <h3 className="mt-4 font-display text-base font-semibold text-ivory">{value.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ivory/75">{value.meaning}</p>
            </motion.li>
          ))}
        </motion.ul>

        <Link
          to="/values"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-gold-light hover:underline"
        >
          See what each value means for our customers
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </section>
  )
}

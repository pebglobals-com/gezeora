import { Lightbulb, ShieldCheck, Sparkles, Heart, Users, ArrowRight, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ButtonLink } from '@/components/ui/Button'
import { values, type ValueIconName } from '@/data/group'
import { fadeUp, stagger, viewportOnce } from '@/lib/motion'

const icons: Record<ValueIconName, LucideIcon> = {
  shield: ShieldCheck,
  lightbulb: Lightbulb,
  sparkles: Sparkles,
  heart: Heart,
  users: Users,
}

export function ValuesStrip() {
  return (
    <section className="section-y overflow-hidden bg-gradient-to-br from-accent/[0.06] via-mist to-aqua/[0.07]">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Our values</p>
            <h2 className="mt-3 max-w-xl text-[clamp(1.9rem,3.6vw,3rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-ink">
              Five values we work by.
            </h2>
          </div>
          <ButtonLink to="/values" variant="secondary">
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
          {values.map((value) => {
            const Icon = icons[value.icon]
            return (
              <motion.li
                key={value.title}
                variants={fadeUp}
                className="group rounded-2xl border border-ink/5 bg-white p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-card motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-accent/10 text-accent">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-4 font-display text-base font-semibold text-ink">{value.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink/55">{value.meaning}</p>
              </motion.li>
            )
          })}
        </motion.ul>

        <Link
          to="/values"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
        >
          See what each value means for our customers
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </section>
  )
}

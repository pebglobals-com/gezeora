import { motion } from 'framer-motion'
import { ArrowRight, Heart, Lightbulb, ShieldCheck, Sparkles, Users, type LucideIcon } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { bakery } from '@/data/bakery'
import { coreValues, type ValueIcon } from '@/data/site'
import { fadeUp, stagger, viewportOnce } from '@/lib/motion'

const icons: Record<ValueIcon, LucideIcon> = {
  shield: ShieldCheck,
  lightbulb: Lightbulb,
  sparkles: Sparkles,
  heart: Heart,
  users: Users,
}

export function CoreValues() {
  return (
    <section
      id="values"
      className="section-y relative overflow-hidden bg-ink text-white"
    >
      <div aria-hidden className="absolute inset-0 bg-grid-soft opacity-40" />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 -top-32 size-[28rem] rounded-full bg-royal-600/30 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -left-24 size-[26rem] rounded-full bg-aqua/10 blur-3xl"
      />

      <div className="container-x relative">
        <SectionHeading
          light
          eyebrow="Core values"
          title={
            <>
              Respect and quality, <span className="text-aqua">in practice.</span>
            </>
          }
          description="Five values shape how we bake, pack and serve — every single day."
          action={
            <ButtonLink to="/values" state={{ fromBusiness: bakery.slug }} variant="outlineLight">
              Read our values
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          }
        />

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          {coreValues.map((value, index) => {
            const Icon = icons[value.icon]
            return (
              <motion.div
                key={value.title}
                variants={fadeUp}
                className="group rounded-3xl border border-white/10 bg-white/[0.04] p-6 transition-colors duration-300 hover:border-aqua/30 hover:bg-white/[0.07]"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-2xl bg-aqua/10 text-aqua">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="text-[11px] font-semibold text-white/25">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-white">
                  {value.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/55">{value.line}</p>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}

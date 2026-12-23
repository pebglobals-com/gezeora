import { motion } from 'framer-motion'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { coreValues } from '@/data/site'
import { sectionVisuals } from '@/data/section-visuals'
import { fadeUp, stagger, viewportOnce } from '@/lib/motion'
import { cn } from '@/lib/utils'

export function CoreValues() {
  return (
    <section
      id="values"
      className="section-y relative overflow-hidden bg-wine-900 text-white"
    >
      <div aria-hidden className="absolute inset-0 bg-grid-soft opacity-40" />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 -top-32 size-[28rem] rounded-full bg-gold/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -left-24 size-[26rem] rounded-full bg-gold/10 blur-3xl"
      />

      <div className="container-x relative">
        <SectionHeading
          tone="heritage"
          light
          eyebrow="Core values"
          title={
            <>
              Respect and quality, <span className="text-gold-light">in practice.</span>
            </>
          }
          description="Five values shape how we bake, pack and serve — every single day."
        />

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          {coreValues.map((value, index) => (
            <motion.div
              key={value.title}
              variants={fadeUp}
              className={cn(
                'group rounded-3xl border border-white/10 bg-white/[0.04] p-6 transition-colors duration-300 hover:border-gold/40 hover:bg-white/[0.07]',
                sectionVisuals.values.borderClassName,
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-white/55">
                  {sectionVisuals.values.numberedLabels[index]}
                </span>
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-white">
                {value.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/55">{value.line}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

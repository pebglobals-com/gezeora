import { motion } from 'framer-motion'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { pillars } from '@/data/site'
import { sectionVisuals } from '@/data/section-visuals'
import { fadeUp, stagger, viewportOnce } from '@/lib/motion'

export function MissionVision() {
  return (
    <section className="section-y bg-white">
      <div className="container-x">
        <SectionHeading tone="heritage"
          align="center"
          eyebrow="Why we bake"
          title="The purpose behind the product."
          description="Mission, vision and culture — the three ideas that guide Gezeora every day."
        />

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="mt-12 grid gap-5 md:grid-cols-3"
        >
          {pillars.map((pillar, index) => (
            <motion.article
              key={pillar.title}
              variants={fadeUp}
              className="group relative overflow-hidden rounded-3xl border border-charcoal/10 bg-cream/60 p-7 transition-all duration-500 hover:-translate-y-1 hover:bg-white hover:shadow-lifted motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <span
                aria-hidden
                className="absolute right-5 top-4 font-display text-5xl font-semibold text-charcoal/[0.05]"
              >
                0{index + 1}
              </span>
              <span aria-hidden className={sectionVisuals.missionVision.accentBarClassName} />
              <h3 className="mt-5 font-display text-xl font-semibold tracking-tight text-charcoal">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/60">{pillar.body}</p>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

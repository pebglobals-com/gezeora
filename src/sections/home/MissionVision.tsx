import { motion } from 'framer-motion'
import { ArrowRight, Eye, HeartHandshake, Target, type LucideIcon } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { bakery } from '@/data/bakery'
import { pillars, type PillarIcon } from '@/data/site'
import { fadeUp, stagger, viewportOnce } from '@/lib/motion'

const icons: Record<PillarIcon, LucideIcon> = {
  target: Target,
  eye: Eye,
  handshake: HeartHandshake,
}

export function MissionVision() {
  return (
    <section className="section-y bg-white">
      <div className="container-x">
        <SectionHeading
          align="center"
          eyebrow="Why we bake"
          title="The purpose behind the product."
          description="Mission, vision and culture — the three ideas that guide Gezeora every day."
          action={
            <ButtonLink to="/about" state={{ fromBusiness: bakery.slug }} variant="secondary">
              About Gezeora
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          }
        />

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="mt-12 grid gap-5 md:grid-cols-3"
        >
          {pillars.map((pillar, index) => {
            const Icon = icons[pillar.icon]
            return (
              <motion.article
                key={pillar.title}
                variants={fadeUp}
                className="group relative overflow-hidden rounded-3xl border border-ink/5 bg-mist/70 p-7 transition-all duration-500 hover:-translate-y-1 hover:bg-white hover:shadow-lifted motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <span
                  aria-hidden
                  className="absolute right-5 top-4 font-display text-5xl font-semibold text-ink/[0.05]"
                >
                  0{index + 1}
                </span>
                <span className="grid size-12 place-items-center rounded-2xl bg-royal-600/10 text-royal-700">
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className="mt-5 font-display text-xl font-semibold tracking-tight text-ink">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/60">{pillar.body}</p>
              </motion.article>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}

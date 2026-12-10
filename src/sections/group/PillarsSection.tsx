import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { pillars } from '@/data/group'
import { sectionVisuals } from '@/data/section-visuals'

export function PillarsSection() {
  return (
    <section className="section-y bg-white">
      <div className="container-x">
        <SectionHeading
          align="center"
          eyebrow="What guides us"
          title="Mission, vision and culture."
          description="The ideas that shape how Gezeora works across every business."
        />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {pillars.map((pillar, index) => (
            <Reveal key={pillar.title} delay={index * 0.08}>
              <article className="relative h-full overflow-hidden rounded-3xl border border-ink/5 bg-mist/70 p-7 transition-all duration-500 hover:-translate-y-1 hover:bg-white hover:shadow-lifted motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                <span
                  aria-hidden
                  className="absolute right-5 top-3 font-display text-5xl font-semibold text-ink/[0.05]"
                >
                  0{index + 1}
                </span>
                <span aria-hidden className={sectionVisuals.missionVision.accentBarClassName} />
                <h3 className="mt-5 font-display text-xl font-semibold tracking-tight text-ink">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/60">{pillar.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

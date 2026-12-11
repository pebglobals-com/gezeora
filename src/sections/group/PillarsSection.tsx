import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { pillars } from '@/data/group'

export function PillarsSection() {
  return (
    <section className="section-y bg-white">
      <div className="container-x">
        <SectionHeading
          align="center"
          tone="heritage"
          eyebrow="What guides us"
          title="Mission, vision and culture."
          description="The ideas that shape how Gezeora works across every business."
        />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {pillars.map((pillar, index) => (
            <Reveal key={pillar.title} delay={index * 0.08}>
              <article className="relative h-full overflow-hidden rounded-3xl border border-wine/10 bg-ivory/70 p-7 transition-all duration-500 hover:-translate-y-1 hover:bg-white hover:shadow-lifted motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                <span
                  aria-hidden
                  className="absolute right-5 top-3 font-display text-5xl font-semibold text-charcoal/[0.05]"
                >
                  0{index + 1}
                </span>
                <span aria-hidden className="block h-0.5 w-10 bg-wine" />
                <h3 className="mt-5 font-display text-xl font-semibold tracking-tight text-charcoal">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/65">{pillar.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

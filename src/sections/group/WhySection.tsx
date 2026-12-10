import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { whyGezeora } from '@/data/group'
import { sectionVisuals } from '@/data/section-visuals'

export function WhySection() {
  return (
    <section className="section-y bg-white">
      <div className="container-x">
        <SectionHeading
          eyebrow="Why Gezeora"
          title="Built on the things we say we believe."
          description="Our mission and culture, expressed in four everyday commitments."
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {whyGezeora.map((item, index) => (
            <Reveal key={item.title} delay={index * 0.07}>
              <article className="h-full rounded-3xl border border-ink/5 bg-gradient-to-b from-mist/80 to-white p-6 transition-shadow hover:shadow-card">
                <span aria-hidden className={sectionVisuals.whyGezeora.accentBarClassName} />
                <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/60">{item.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

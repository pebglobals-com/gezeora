import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { whyGezeora } from '@/data/group'

export function WhySection() {
  return (
    <section className="section-y bg-white">
      <div className="container-x">
        <SectionHeading
          tone="heritage"
          eyebrow="Why Gezeora"
          title="Built on the things we say we believe."
          description="Our mission and culture, expressed in four everyday commitments."
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {whyGezeora.map((item, index) => (
            <Reveal key={item.title} delay={index * 0.07}>
              <article className="h-full rounded-3xl border border-wine/10 bg-gradient-to-b from-cream/70 to-white p-6 transition-shadow hover:shadow-card">
                <span aria-hidden className="block h-0.5 w-10 bg-wine" />
                <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-charcoal">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/65">{item.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

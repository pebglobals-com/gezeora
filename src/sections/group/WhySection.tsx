import { BadgeCheck, Heart, Leaf, Users, type LucideIcon } from 'lucide-react'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { whyGezeora } from '@/data/group'

const icons: Record<(typeof whyGezeora)[number]['icon'], LucideIcon> = {
  badge: BadgeCheck,
  leaf: Leaf,
  heart: Heart,
  users: Users,
}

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
          {whyGezeora.map((item, index) => {
            const Icon = icons[item.icon]
            return (
              <Reveal key={item.title} delay={index * 0.07}>
                <article className="h-full rounded-3xl border border-ink/5 bg-gradient-to-b from-mist/80 to-white p-6 transition-shadow hover:shadow-card">
                  <span className="grid size-11 place-items-center rounded-2xl bg-accent text-white">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/60">{item.body}</p>
                </article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

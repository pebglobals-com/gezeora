import { Reveal } from '@/components/ui/Reveal'
import { group } from '@/data/group'

export function IntroSection() {
  return (
    <section className="section-y bg-white">
      <div className="container-x grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <Reveal>
          <p className="eyebrow">Who we are</p>
          <h2 className="mt-4 text-[clamp(2rem,3.8vw,3rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-ink">
            A group of businesses built on respect and quality.
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="text-lg leading-relaxed text-ink/65">{group.description}</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              ['Six', 'businesses'],
              ['Nationwide', 'coverage'],
              ['Four', 'sectors'],
            ].map(([number, label]) => (
              <div key={label} className="rounded-2xl border border-ink/5 bg-mist/70 p-4">
                <p className="font-display text-2xl font-semibold text-accent">{number}</p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-ink/45">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

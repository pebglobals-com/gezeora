import {
  CalendarCheck,
  Leaf,
  MapPin,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'
import { trustPoints, type TrustIcon } from '@/data/site'

const icons: Record<TrustIcon, LucideIcon> = {
  shield: ShieldCheck,
  leaf: Leaf,
  sparkles: Sparkles,
  calendar: CalendarCheck,
  pin: MapPin,
}

export function TrustStrip() {
  return (
    <section aria-label="Our standards" className="border-y border-charcoal/10 bg-white py-5">
      <div className="marquee mask-fade-x overflow-hidden">
        <div className="marquee-track flex w-max">
          {[0, 1].map((group) => (
            <div
              key={group}
              aria-hidden={group === 1}
              className="flex shrink-0 items-center gap-10 pr-10"
            >
              {trustPoints.map((point) => {
                const Icon = icons[point.icon]
                return (
                  <span
                    key={`${group}-${point.label}`}
                    className="flex items-center gap-2.5 whitespace-nowrap text-sm font-medium text-charcoal/60"
                  >
                    <Icon className="size-4 text-gold-dark" aria-hidden />
                    {point.label}
                    <span className="ml-7 size-1 rounded-full bg-charcoal/20" aria-hidden />
                  </span>
                )
              })}
            </div>
          ))}
        </div>
      </div>
      <p className="sr-only">
        Bromate free, saccharine free, hygienic production, open 7 days, serving customers nationwide.
      </p>
    </section>
  )
}

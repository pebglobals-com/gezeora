import { ArrowRight } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { bakeryHref } from '@/data/bakery'

export function VisitUs() {
  return (
    <section id="contact" className="section-y bg-white">
      <div className="container-x">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow-gold">Visit us</p>
          <h2 className="mt-4 font-display text-[clamp(2rem,3.8vw,3rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-charcoal">
            Find us in Warri.
          </h2>
          <p className="mt-4 leading-relaxed text-charcoal/60">
            You can find our address, phone, opening hours and email on our contact page.
          </p>
          <div className="mt-8">
            <ButtonLink to={bakeryHref('/contact')} variant="wine" size="lg">
              Contact us
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  )
}

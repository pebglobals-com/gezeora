import { ArrowRight, MessageCircle } from 'lucide-react'
import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { ButtonLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'

export function EnquirySection() {
  return (
    <section id="contact" className="section-y relative overflow-hidden bg-wine">
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-24 size-[28rem] rounded-full bg-gold/15 blur-3xl" />
      <div className="container-x relative">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow-gold eyebrow-gold-light">Get in touch</p>
            <h2 className="mt-4 text-[clamp(2rem,4vw,3.2rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ivory">
              Tell us what you need.
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-ivory/75 sm:text-lg">
              Whether you are looking for bread, a rice quote or information about the group, send
              us a message and we will point you in the right direction.
            </p>

            <ButtonLink to="/contact" variant="ivory" size="lg" className="mt-8">
              <MessageCircle className="size-4" aria-hidden />
              Find contact details
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          </Reveal>

          <Reveal delay={0.1}>
            <EnquiryForm tone="heritage" />
          </Reveal>
        </div>
      </div>
    </section>
  )
}

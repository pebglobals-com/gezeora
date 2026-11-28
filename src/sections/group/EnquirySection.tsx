import { ArrowRight, MessageCircle } from 'lucide-react'
import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { Reveal } from '@/components/ui/Reveal'
import { group, waLink } from '@/data/group'

export function EnquirySection() {
  return (
    <section id="contact" className="section-y relative overflow-hidden bg-gradient-to-b from-accent/[0.07] to-mist">
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-24 size-[28rem] rounded-full bg-aqua/15 blur-3xl" />
      <div className="container-x relative">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow">Get in touch</p>
            <h2 className="mt-4 text-[clamp(2rem,4vw,3.2rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink">
              Tell us what you need.
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-ink/60 sm:text-lg">
              Whether you are looking for bread, a rice quote or information about the group, send
              us a message and we will point you in the right direction.
            </p>

            <div className="mt-8 space-y-3 rounded-2xl border border-ink/5 bg-white p-5 shadow-soft">
              <a
                href={waLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink hover:text-accent"
              >
                <MessageCircle className="size-4 text-[#25D366]" aria-hidden />
                {group.contact.phoneDisplay}
              </a>
              <p className="text-sm text-ink/55">{group.contact.hours}</p>
              <p className="text-sm leading-relaxed text-ink/55">
                {group.contact.addressLines.join(', ')}
              </p>
            </div>

            <a
              href={waLink('Hello Gezeora, I would like to send an enquiry.')}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-accent/20 px-5 text-sm font-semibold text-accent transition-colors hover:bg-accent/5"
            >
              Or message us on WhatsApp
              <ArrowRight className="size-4" aria-hidden />
            </a>
          </Reveal>

          <Reveal delay={0.1}>
            <EnquiryForm />
          </Reveal>
        </div>
      </div>
    </section>
  )
}

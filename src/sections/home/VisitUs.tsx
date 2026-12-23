import { motion } from 'framer-motion'
import { ArrowUpRight, Clock, MapPin, MessageCircle, Phone } from 'lucide-react'
import { ButtonAnchor } from '@/components/ui/Button'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { bakery, bakeryWaLink } from '@/data/bakery'
import {
  addressLines,
  formatPhone,
  mapDirectionsHref,
  mapEmbedSrc,
  telHref,
} from '@/data/businesses'
import { fadeUp, stagger, viewportOnce } from '@/lib/motion'

export function VisitUs() {
  const lines = addressLines(bakery)
  const directions = mapDirectionsHref(bakery)
  const embed = mapEmbedSrc(bakery)
  const phoneHref = telHref(bakery)
  const phone = formatPhone(bakery.contact.phone)
  const wa = bakeryWaLink('I would like to place an order.')

  return (
    <section id="contact" className="section-y bg-white">
      <div className="container-x">
        <SectionHeading tone="heritage"
          eyebrow="Visit us"
          title="Find us in Warri."
          description="Stop by the bakery, call ahead, or send us a message — we are open every day."
          action={
            directions && (
              <ButtonAnchor
                href={directions}
                target="_blank"
                rel="noopener noreferrer"
                variant="ivory"
              >
                Get directions
                <ArrowUpRight className="size-4" aria-hidden />
              </ButtonAnchor>
            )
          }
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={viewportOnce}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1"
          >
            <motion.div
              variants={fadeUp}
              className="rounded-3xl border border-charcoal/10 bg-cream/50 p-6"
            >
              <span className="grid size-11 place-items-center rounded-2xl bg-wine/[0.07] text-wine">
                <MapPin className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-charcoal">Address</h3>
              <address className="mt-2 not-italic text-sm leading-relaxed text-charcoal/60">
                {lines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </address>
              {directions && (
                <a
                  href={directions}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-wine hover:underline"
                >
                  Open in Google Maps
                  <ArrowUpRight className="size-4" aria-hidden />
                </a>
              )}
            </motion.div>

            <motion.div
              variants={fadeUp}
              className="rounded-3xl border border-charcoal/10 bg-cream/50 p-6"
            >
              <span className="grid size-11 place-items-center rounded-2xl bg-wine/[0.07] text-wine">
                <Phone className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-charcoal">
                Phone &amp; hours
              </h3>
              {phoneHref && phone && (
                <a
                  href={phoneHref}
                  className="mt-2 inline-block text-sm font-semibold text-charcoal/80 transition-colors hover:text-wine"
                >
                  {phone}
                </a>
              )}
              {bakery.contact.hours && (
                <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-charcoal/60">
                  <Clock className="mt-0.5 size-4 shrink-0 text-gold-dark" aria-hidden />
                  {bakery.contact.hours}
                </p>
              )}
            </motion.div>

            <motion.div
              variants={fadeUp}
              className="rounded-3xl bg-wine-900 p-6 text-white sm:col-span-2 lg:col-span-1"
            >
              <span className="grid size-11 place-items-center rounded-2xl bg-white/10 text-gold-light">
                <MessageCircle className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold">WhatsApp</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/60">
                The quickest way to check availability, pricing and pack sizes.
              </p>
              {wa && (
                <ButtonAnchor
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="ivory"
                  size="sm"
                  className="mt-4"
                >
                  Start a chat
                  <ArrowUpRight className="size-4" aria-hidden />
                </ButtonAnchor>
              )}
            </motion.div>
          </motion.div>

          {embed && (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden rounded-3xl border border-charcoal/10 bg-cream/60 shadow-soft"
            >
              <iframe
                  title={`Map showing ${bakery.name}`}
                src={embed}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-[320px] w-full sm:h-[420px] lg:h-full lg:min-h-[480px]"
              />
            </motion.div>
          )}
        </div>
      </div>
    </section>
  )
}

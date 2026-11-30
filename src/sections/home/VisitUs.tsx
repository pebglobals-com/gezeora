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
        <SectionHeading
          eyebrow="Visit us"
          title="Find us in Warri."
          description="Stop by the bakery, call ahead, or send us a message — we are open every day."
          action={
            directions && (
              <ButtonAnchor
                href={directions}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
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
              className="rounded-3xl border border-ink/5 bg-mist/60 p-6"
            >
              <span className="grid size-11 place-items-center rounded-2xl bg-royal-600/10 text-royal-700">
                <MapPin className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-ink">Address</h3>
              <address className="mt-2 not-italic text-sm leading-relaxed text-ink/60">
                {lines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </address>
              {directions && (
                <a
                  href={directions}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-royal-700 hover:underline"
                >
                  Open in Google Maps
                  <ArrowUpRight className="size-4" aria-hidden />
                </a>
              )}
            </motion.div>

            <motion.div
              variants={fadeUp}
              className="rounded-3xl border border-ink/5 bg-mist/60 p-6"
            >
              <span className="grid size-11 place-items-center rounded-2xl bg-royal-600/10 text-royal-700">
                <Phone className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-ink">
                Phone &amp; hours
              </h3>
              {phoneHref && phone && (
                <a
                  href={phoneHref}
                  className="mt-2 inline-block text-sm font-semibold text-ink/80 transition-colors hover:text-royal-700"
                >
                  {phone}
                </a>
              )}
              {bakery.contact.hours && (
                <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-ink/60">
                  <Clock className="mt-0.5 size-4 shrink-0 text-royal-600" aria-hidden />
                  {bakery.contact.hours}
                </p>
              )}
            </motion.div>

            <motion.div
              variants={fadeUp}
              className="rounded-3xl bg-ink p-6 text-white sm:col-span-2 lg:col-span-1"
            >
              <span className="grid size-11 place-items-center rounded-2xl bg-white/10 text-aqua">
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
                  variant="white"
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
              className="overflow-hidden rounded-3xl border border-ink/5 bg-mist shadow-soft"
            >
              <iframe
                title="Map showing Big Dad Bakery Warri"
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

import { motion } from 'framer-motion'
import { ArrowUpRight, Clock, MapPin, MessageCircle, Phone } from 'lucide-react'
import { ButtonAnchor } from '@/components/ui/Button'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { bakeryWaLink } from '@/data/bakery'
import { mapsDirectionsUrl, mapsEmbedUrl, site } from '@/data/site'
import { fadeUp, stagger, viewportOnce } from '@/lib/motion'

export function VisitUs() {
  return (
    <section id="contact" className="section-y bg-white">
      <div className="container-x">
        <SectionHeading
          eyebrow="Visit us"
          title="Find us in Warri."
          description="Stop by the bakery, call ahead, or send us a message — we are open every day."
          action={
            <ButtonAnchor
              href={mapsDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
            >
              Get directions
              <ArrowUpRight className="size-4" aria-hidden />
            </ButtonAnchor>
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
                <p>{site.contact.address.line1}</p>
                <p>{site.contact.address.line2}</p>
                <p>{site.contact.address.line3}</p>
              </address>
              <a
                href={mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-royal-700 hover:underline"
              >
                Open in Google Maps
                <ArrowUpRight className="size-4" aria-hidden />
              </a>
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
              <a
                href={site.contact.phoneHref}
                className="mt-2 inline-block text-sm font-semibold text-ink/80 transition-colors hover:text-royal-700"
              >
                {site.contact.phoneDisplay}
              </a>
              <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-ink/60">
                <Clock className="mt-0.5 size-4 shrink-0 text-royal-600" aria-hidden />
                {site.contact.hours}
              </p>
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
              <ButtonAnchor
                href={bakeryWaLink('Hello Gezeora, I would like to place an order.')}
                target="_blank"
                rel="noopener noreferrer"
                variant="white"
                size="sm"
                className="mt-4"
              >
                Start a chat
                <ArrowUpRight className="size-4" aria-hidden />
              </ButtonAnchor>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportOnce}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden rounded-3xl border border-ink/5 bg-mist shadow-soft"
          >
            <iframe
              title="Map showing Big Dad Bakery Warri"
              src={mapsEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              className="h-[320px] w-full sm:h-[420px] lg:h-full lg:min-h-[480px]"
            />
          </motion.div>
        </div>
      </div>
    </section>
  )
}

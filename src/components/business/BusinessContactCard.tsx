import { motion } from 'framer-motion'
import { ArrowUpRight, Clock3, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  addressLines,
  businessHref,
  formatPhone,
  mapDirectionsHref,
  telHref,
  waHref,
  type Business,
} from '@/data/businesses'
import { easeOut, viewportOnce } from '@/lib/motion'

export function BusinessContactCard({
  business,
  index,
}: {
  business: Business
  index: number
}) {
  const phoneHref = telHref(business)
  const wa = waHref(business)
  const phone = formatPhone(business.contact.phone)
  const whatsapp = formatPhone(business.contact.whatsapp)
  const directions = mapDirectionsHref(business)
  const lines = addressLines(business)
  const hasDetails =
    lines.length > 0 ||
    Boolean(phoneHref) ||
    Boolean(wa) ||
    Boolean(business.contact.hours) ||
    Boolean(business.contact.email)
  const live = business.status === 'live'

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewportOnce}
      transition={{ duration: 0.5, ease: easeOut, delay: index * 0.05 }}
      className="flex h-full flex-col rounded-[1.75rem] border border-ink/5 bg-white p-6 shadow-card"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-semibold tracking-tight text-ink">
            {business.name}
          </h3>
          <p className="mt-1 text-sm text-ink/55">{business.city ?? 'Location to be announced'}</p>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
            live ? 'bg-accent/10 text-accent' : 'bg-sun/15 text-[#946000]'
          }`}
        >
          {live ? 'Live' : 'Coming Soon'}
        </span>
      </div>

      {hasDetails ? (
        <div className="mt-5 space-y-2.5 text-sm text-ink/65">
          {lines.length > 0 && (
            <p className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
              <span>{lines.join(', ')}</span>
            </p>
          )}
          {phoneHref && phone && (
            <p className="flex items-center gap-2.5">
              <Phone className="size-4 shrink-0 text-accent" aria-hidden />
              <a href={phoneHref} className="hover:text-accent">
                {phone}
              </a>
            </p>
          )}
          {wa && (
            <p className="flex items-center gap-2.5">
              <MessageCircle className="size-4 shrink-0 text-[#25D366]" aria-hidden />
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent"
              >
                {whatsapp ?? 'Chat on WhatsApp'}
              </a>
            </p>
          )}
          {business.contact.hours && (
            <p className="flex items-start gap-2.5">
              <Clock3 className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
              <span>{business.contact.hours}</span>
            </p>
          )}
          {business.contact.email && (
            <p className="flex items-center gap-2.5">
              <Mail className="size-4 shrink-0 text-accent" aria-hidden />
              <a href={`mailto:${business.contact.email}`} className="hover:text-accent">
                {business.contact.email}
              </a>
            </p>
          )}
        </div>
      ) : (
        <p className="mt-5 rounded-xl border border-dashed border-ink/15 bg-mist/40 p-4 text-sm text-ink/60">
          Contact details coming soon
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-accent">
        {directions && (
          <a
            href={directions}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1 hover:underline"
          >
            Get Directions
            <ArrowUpRight className="size-4" aria-hidden />
          </a>
        )}
        <Link
          to={`${businessHref(business)}/contact`}
          className="inline-flex min-h-11 items-center gap-1 hover:underline"
        >
          Visit contact page
          <ArrowUpRight className="size-4" aria-hidden />
        </Link>
      </div>
    </motion.article>
  )
}

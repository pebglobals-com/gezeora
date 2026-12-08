import { Clock3, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import {
  addressLines,
  formatPhone,
  mapDirectionsHref,
  mapEmbedSrc,
  mapSatelliteEmbedSrc,
  telHref,
  waHref,
  type Business,
} from '@/data/businesses'

const cardClass = 'flex gap-4 rounded-2xl border border-ink/5 bg-mist/60 p-5'
const labelClass = 'text-[10px] font-bold uppercase tracking-[0.16em] text-ink/45'

export function BusinessContactDetails({
  business,
  showMissingNote = false,
  satelliteMap = false,
}: {
  business: Business
  showMissingNote?: boolean
  satelliteMap?: boolean
}) {
  const phoneHref = telHref(business)
  const wa = waHref(business)
  const phone = formatPhone(business.contact.phone)
  const whatsapp = formatPhone(business.contact.whatsapp)
  const directions = mapDirectionsHref(business)
  const embed = satelliteMap ? mapSatelliteEmbedSrc(business) : mapEmbedSrc(business)
  const lines = addressLines(business)
  const hasAny =
    lines.length > 0 ||
    Boolean(phoneHref) ||
    Boolean(wa) ||
    Boolean(business.contact.hours) ||
    Boolean(business.contact.email)

  return (
    <div className="space-y-3">
      {lines.length > 0 && (
        <div className={cardClass}>
          <MapPin className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
          <div>
            <p className={labelClass}>Address</p>
            <address className="mt-1 not-italic leading-relaxed text-ink/75">
              {lines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
            {directions && (
              <a
                href={directions}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-sm font-semibold text-accent hover:underline"
              >
                Get Directions
              </a>
            )}
          </div>
        </div>
      )}

      {phoneHref && phone && (
        <div className={cardClass}>
          <Phone className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
          <div>
            <p className={labelClass}>Phone</p>
            <a
              href={phoneHref}
              className="mt-1 inline-block font-semibold text-ink hover:text-accent"
            >
              {phone}
            </a>
          </div>
        </div>
      )}

      {wa && (
        <div className={cardClass}>
          <MessageCircle className="mt-0.5 size-5 shrink-0 text-[#25D366]" aria-hidden />
          <div>
            <p className={labelClass}>WhatsApp</p>
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block font-semibold text-ink hover:text-accent"
            >
              {whatsapp ?? 'Chat on WhatsApp'}
            </a>
          </div>
        </div>
      )}

      {business.contact.hours && (
        <div className={cardClass}>
          <Clock3 className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
          <div>
            <p className={labelClass}>Hours</p>
            <p className="mt-1 font-semibold text-ink">{business.contact.hours}</p>
          </div>
        </div>
      )}

      {business.contact.email && (
        <div className={cardClass}>
          <Mail className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
          <div>
            <p className={labelClass}>Email</p>
            <a
              href={`mailto:${business.contact.email}`}
              className="mt-1 inline-block font-semibold text-ink hover:text-accent"
            >
              {business.contact.email}
            </a>
          </div>
        </div>
      )}

      {showMissingNote && !phoneHref && !wa && (
        <p className="rounded-2xl border border-dashed border-ink/15 bg-mist/40 p-5 text-sm leading-relaxed text-ink/60">
          Phone and WhatsApp details will be added soon. Please use the form below.
        </p>
      )}

      {!hasAny && !showMissingNote && (
        <p className="rounded-2xl border border-dashed border-ink/15 bg-mist/40 p-5 text-sm leading-relaxed text-ink/60">
          Contact details coming soon.
        </p>
      )}

      {embed && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-ink/5">
          <iframe
            src={embed}
            title={`${satelliteMap ? 'Satellite map' : 'Map'} showing ${business.name}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-72 w-full border-0 grayscale-[0.2]"
          />
        </div>
      )}
    </div>
  )
}

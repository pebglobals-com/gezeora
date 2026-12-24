import { Clock3, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import {
  addressLinesFor,
  branchRegionSlug,
  formatPhone,
  mapDirectionsHrefFor,
  mapEmbedSrcFor,
  mapSatelliteEmbedSrcFor,
  telHrefFor,
  waHrefFor,
  type Business,
  type BusinessBranch,
} from '@/data/businesses'

const cardClass = 'flex gap-4 rounded-2xl border border-ink/5 bg-mist/60 p-5'
const labelClass = 'text-[10px] font-bold uppercase tracking-[0.16em] text-ink/45'

function branchesOf(business: Business): BusinessBranch[] {
  if (business.branches.length > 0) return business.branches
  return [
    {
      label: business.shortName,
      city: business.city ?? 'Warri',
      region: null,
      postalCode: null,
      ...business.contact,
    },
  ]
}

function BranchDetails({
  branch,
  satelliteMap,
  cardClass,
}: {
  branch: BusinessBranch
  satelliteMap: boolean
  cardClass: string
}) {
  const phoneHref = telHrefFor(branch.phone)
  const phone = formatPhone(branch.phone)
  const wa = waHrefFor(branch.whatsapp)
  const whatsapp = formatPhone(branch.whatsapp)
  const directions = mapDirectionsHrefFor(branch.address)
  const embed = satelliteMap
    ? mapSatelliteEmbedSrcFor(branch.address)
    : mapEmbedSrcFor(branch.address)
  const lines = addressLinesFor(branch.address)

  return (
    <div className="space-y-3">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">
        {branch.label} · {branch.city}
      </p>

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

      {branch.hours && (
        <div className={cardClass}>
          <Clock3 className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
          <div>
            <p className={labelClass}>Hours</p>
            <p className="mt-1 font-semibold text-ink">{branch.hours}</p>
          </div>
        </div>
      )}

      {branch.email && (
        <div className={cardClass}>
          <Mail className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
          <div>
            <p className={labelClass}>Email</p>
            <a
              href={`mailto:${branch.email}`}
              className="mt-1 inline-block font-semibold text-ink hover:text-accent"
            >
              {branch.email}
            </a>
          </div>
        </div>
      )}

      {embed && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-ink/5">
          <iframe
            src={embed}
            title={`${satelliteMap ? 'Satellite map' : 'Map'} showing ${branch.label} in ${branch.city}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-72 w-full border-0 grayscale-[0.2]"
          />
        </div>
      )}
    </div>
  )
}

export function BusinessContactDetails({
  business,
  showMissingNote = false,
  satelliteMap = false,
  tone = 'default',
  onlyRegionSlug,
}: {
  business: Business
  showMissingNote?: boolean
  satelliteMap?: boolean
  tone?: 'default' | 'cream'
  onlyRegionSlug?: string
}) {
  const branches = branchesOf(business).filter(
    (branch) => !onlyRegionSlug || branchRegionSlug(branch) === onlyRegionSlug,
  )
  const anyPhone = branches.some((branch) => telHrefFor(branch.phone) || waHrefFor(branch.whatsapp))
  const resolvedCardClass =
    tone === 'cream'
      ? 'flex gap-4 rounded-2xl border border-charcoal/10 bg-cream/50 p-5'
      : cardClass

  return (
    <div className="space-y-8">
      {branches.map((branch) => (
        <BranchDetails
          key={branch.label}
          branch={branch}
          satelliteMap={satelliteMap}
          cardClass={resolvedCardClass}
        />
      ))}

      {showMissingNote && !anyPhone && (
        <p
          className={
            tone === 'cream'
              ? 'rounded-2xl border border-dashed border-charcoal/15 bg-cream/40 p-5 text-sm leading-relaxed text-charcoal/60'
              : 'rounded-2xl border border-dashed border-ink/15 bg-mist/40 p-5 text-sm leading-relaxed text-ink/60'
          }
        >
          Please use the form below.
        </p>
      )}
    </div>
  )
}

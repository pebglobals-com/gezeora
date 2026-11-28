import { MapPin, ArrowUpRight, Building2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { businesses, businessHref, type BusinessCity } from '@/data/businesses'
import { group, mapsDirectionsUrl, mapsEmbedUrl } from '@/data/group'

function CityCard({ city }: { city: BusinessCity }) {
  const list = businesses.filter((business) => business.city === city)
  const hasAddress = city === 'Warri'

  return (
    <article className="overflow-hidden rounded-[1.75rem] border border-ink/5 bg-white shadow-card">
      <div className="p-7">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-accent/10 text-accent">
            {hasAddress ? (
              <MapPin className="size-5" aria-hidden />
            ) : (
              <Building2 className="size-5" aria-hidden />
            )}
          </span>
          <div>
            <h3 className="font-display text-xl font-semibold text-ink">{city}</h3>
            <p className="text-xs text-ink/50">{list.length} businesses</p>
          </div>
        </div>

        <ul className="mt-6 space-y-2.5">
          {list.map((business) => (
            <li key={business.slug}>
              <Link
                to={businessHref(business)}
                className="flex items-center justify-between gap-3 rounded-xl bg-mist/70 px-4 py-3 text-sm text-ink/75 transition-colors hover:bg-accent/[0.06] hover:text-accent"
              >
                <span className="truncate">{business.shortName}</span>
                <ArrowUpRight className="size-4 shrink-0 text-ink/35" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>

        {hasAddress ? (
          <div className="mt-6 rounded-2xl bg-mist/70 p-4">
            <address className="not-italic text-sm leading-relaxed text-ink/60">
              {group.contact.addressLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
            <a
              href={mapsDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
            >
              Get directions
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-ink/15 bg-mist/50 p-4 text-sm text-ink/60">
            <p className="font-semibold text-ink/75">Opening soon online</p>
            <p className="mt-1 leading-relaxed">
              Details for our Port Harcourt businesses will be published here when available.
            </p>
          </div>
        )}
      </div>

      {hasAddress && (
        <iframe
          src={mapsEmbedUrl}
          title={`Map showing our address in ${city}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-64 w-full border-0 grayscale-[0.2]"
        />
      )}
    </article>
  )
}

export function OperatingCities() {
  return (
    <section className="section-y bg-mist">
      <div className="container-x">
        <SectionHeading
          eyebrow="Where we operate"
          title="Warri and Port Harcourt."
          description="Our businesses are spread across two Nigerian cities, with more locations planned."
        />
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <Reveal>
            <CityCard city="Warri" />
          </Reveal>
          <Reveal delay={0.1}>
            <CityCard city="Port Harcourt" />
          </Reveal>
        </div>
      </div>
    </section>
  )
}

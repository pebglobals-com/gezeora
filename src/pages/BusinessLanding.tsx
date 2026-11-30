import { ArrowRight, Clock3, MapPin, MessageCircle, Phone } from 'lucide-react'
import { ButtonAnchor, ButtonLink } from '@/components/ui/Button'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { BusinessIconMark } from '@/components/ui/BusinessIcon'
import { DesignedVisual } from '@/components/ui/DesignedVisual'
import { Reveal } from '@/components/ui/Reveal'
import {
  addressLines,
  businessHref,
  formatPhone,
  telHref,
  waHref,
  type Business,
} from '@/data/businesses'

export function BusinessLanding({ business }: { business: Business }) {
  const isBakery = business.category === 'Bakery'
  const message = isBakery
    ? `Hello ${business.name}, I would like to place an order.`
    : `Hello ${business.name}, I would like to request a quote.`
  const cta = waHref(business, message)
  const phoneHref = telHref(business)
  const phone = formatPhone(business.contact.phone)
  const lines = addressLines(business)
  const ctaLabel = isBakery ? 'Order on WhatsApp' : 'Request a Quote on WhatsApp'

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-white to-mist">
        <div className="container-x py-12 sm:py-16">
          <Breadcrumbs
            items={[{ label: 'Our businesses', to: '/businesses' }, { label: business.shortName }]}
          />
          <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
                <BusinessIconMark name={business.icon} className="size-3.5" />
                {business.category}
              </span>
              <h1 className="mt-6 text-[clamp(2.4rem,5vw,4.2rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-ink">
                {business.name}
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/65">{business.tagline}</p>
              <p className="mt-4 max-w-xl leading-relaxed text-ink/60">{business.description}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                {cta && (
                  <ButtonAnchor
                    href={cta}
                    target="_blank"
                    rel="noopener noreferrer"
                    size="lg"
                  >
                    <MessageCircle className="size-4" aria-hidden />
                    {ctaLabel}
                  </ButtonAnchor>
                )}
                <ButtonLink to="/contact" variant="secondary" size="lg">
                  Contact us
                  <ArrowRight className="size-4" aria-hidden />
                </ButtonLink>
              </div>
            </div>

            <DesignedVisual
              business={business}
              className="aspect-[4/3] w-full rounded-[2rem] shadow-lifted"
              label={business.category}
            />
          </div>
        </div>
      </section>

      <section className="section-y bg-white">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_0.8fr]">
          <Reveal>
            <p className="eyebrow">What we offer</p>
            <h2 className="mt-4 text-[clamp(1.9rem,3.5vw,2.8rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-ink">
              {business.category} in {business.city ?? 'Nigeria'}.
            </h2>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {business.services.map((service) => (
                <li
                  key={service}
                  className="rounded-2xl border border-ink/5 bg-mist/60 p-5 text-sm font-medium text-ink/75"
                >
                  {service}
                </li>
              ))}
            </ul>
            {business.rating && (
              <p className="mt-6 text-sm text-ink/55">
                {business.rating.value} / 5 from {business.rating.reviewCount} reviews on the
                Warri bakery listing.
              </p>
            )}
          </Reveal>

          <Reveal delay={0.1}>
            <div className="rounded-[1.75rem] border border-ink/5 bg-mist/60 p-6">
              <h2 className="font-display text-xl font-semibold text-ink">Business details</h2>
              <div className="mt-5 space-y-4 text-sm text-ink/70">
                {(business.city || lines.length > 0) && (
                  <p className="flex items-start gap-3">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                    <span>
                      {business.city}
                      {lines.length > 0 && (
                        <>
                          <br />
                          {lines.join(', ')}
                        </>
                      )}
                    </span>
                  </p>
                )}
                {phoneHref && phone && (
                  <p className="flex items-center gap-3">
                    <Phone className="size-4 shrink-0 text-accent" aria-hidden />
                    <a href={phoneHref} className="hover:text-accent">
                      {phone}
                    </a>
                  </p>
                )}
                {business.contact.hours && (
                  <p className="flex items-center gap-3">
                    <Clock3 className="size-4 shrink-0 text-accent" aria-hidden />
                    {business.contact.hours}
                  </p>
                )}
                {cta && (
                  <p className="flex items-center gap-3">
                    <MessageCircle className="size-4 shrink-0 text-[#25D366]" aria-hidden />
                    <a href={cta} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                      Chat on WhatsApp
                    </a>
                  </p>
                )}
              </div>
              <ButtonLink to="/businesses" variant="secondary" className="mt-7 w-full">
                View all businesses
              </ButtonLink>
              <LinkToAbout slug={business.slug} />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}

function LinkToAbout({ slug }: { slug: string }) {
  return (
    <ButtonLink to="/about" state={{ fromBusiness: slug }} variant="ghost" className="mt-3 w-full">
      About Gezeora
    </ButtonLink>
  )
}

import { ArrowRight, Clock3, MapPin, MessageCircle, Phone } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { PageHero } from '@/components/ui/PageHero'
import type { Business } from '@/data/businesses'
import { group } from '@/data/group'
import { riceHref, riceWaLink } from '@/data/rice'
import { useSeo } from '@/hooks/useSeo'

export function RiceContact({ business }: { business: Business }) {
  useSeo({
    title: `Contact · ${business.name}`,
    description: `Contact ${business.name}. Call or WhatsApp the group line for wholesale rice enquiries in Warri.`,
  })

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Talk to us about wholesale rice."
        description="Use the group line until separate wholesale contact details are supplied."
        crumbs={[
          { label: 'Our businesses', to: '/businesses' },
          { label: business.shortName, to: riceHref(business) },
          { label: 'Contact' },
        ]}
      />

      <section className="section-y bg-white">
        <div className="container-x grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-3">
            {business.phoneHref && business.phoneDisplay && (
              <div className="flex gap-4 rounded-2xl border border-ink/5 bg-mist/60 p-5">
                <Phone className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink/45">
                    Phone
                  </p>
                  <a
                    href={business.phoneHref}
                    className="mt-1 inline-block font-semibold text-ink hover:text-accent"
                  >
                    {business.phoneDisplay}
                  </a>
                </div>
              </div>
            )}

            {business.whatsappNumber && (
              <div className="flex gap-4 rounded-2xl border border-ink/5 bg-mist/60 p-5">
                <MessageCircle className="mt-0.5 size-5 shrink-0 text-[#25D366]" aria-hidden />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink/45">
                    WhatsApp
                  </p>
                  <a
                    href={riceWaLink(business)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block font-semibold text-ink hover:text-accent"
                  >
                    Chat on WhatsApp
                  </a>
                </div>
              </div>
            )}

            {business.city && (
              <div className="flex gap-4 rounded-2xl border border-ink/5 bg-mist/60 p-5">
                <MapPin className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink/45">
                    Location
                  </p>
                  <p className="mt-1 font-semibold text-ink">{business.city}</p>
                </div>
              </div>
            )}

            {business.hours ? (
              <div className="flex gap-4 rounded-2xl border border-ink/5 bg-mist/60 p-5">
                <Clock3 className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink/45">
                    Hours
                  </p>
                  <p className="mt-1 font-semibold text-ink">{business.hours}</p>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-ink/15 bg-mist/40 p-5 text-sm leading-relaxed text-ink/55">
                Separate wholesale opening hours have not been published. Call the group line and
                we will help you.
              </div>
            )}
          </div>

          <div className="rounded-[1.75rem] border border-accent/10 bg-[#FFFBF3] p-7 sm:p-9">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
              Ready to send a quote request?
            </h2>
            <p className="mt-3 leading-relaxed text-ink/60">
              Tell us your requirements and we will reply with the current rice range, prices and
              available quantities.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <ButtonLink to={riceHref(business, '/request-quote')} size="lg">
                Request a quote
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink
                to="/contact"
                state={{ fromBusiness: business.slug }}
                variant="secondary"
                size="lg"
              >
                Group contact
              </ButtonLink>
            </div>
            <p className="mt-6 text-xs leading-relaxed text-ink/45">
              General enquiries for {group.shortName} can also use the group contact page.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}

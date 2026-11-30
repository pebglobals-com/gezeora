import { ArrowRight } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { PageHero } from '@/components/ui/PageHero'
import { bakery, bakeryHref, bakeryWaLink } from '@/data/bakery'
import { group } from '@/data/group'
import { useSeo } from '@/hooks/useSeo'
import { VisitUs } from '@/sections/home/VisitUs'

export default function BakeryContact() {
  useSeo({
    title: `Contact · ${bakery.name}`,
    description: `Visit or contact ${bakery.name} at 23 Gbiaye Street, Warri. Phone and WhatsApp ${bakery.phoneDisplay}. Open daily 8AM–6PM.`,
  })

  return (
    <>
      <PageHero
        eyebrow="Contact the bakery"
        title="Come and see us in Warri."
        description="Call, message us on WhatsApp, or find our address and opening hours below."
        crumbs={[
          { label: bakery.shortName, to: bakeryHref() },
          { label: 'Contact' },
        ]}
      />
      <VisitUs />

      <section className="bg-white py-12">
        <div className="container-x flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-ink/5 bg-mist/70 p-6 sm:p-8">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">
              Want to ask about the rest of the group?
            </h2>
            <p className="mt-2 text-sm text-ink/60">
              {group.name} has six businesses across Warri and Port Harcourt.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to="/contact" variant="secondary">
              Group contact
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <a
              href={bakeryWaLink('I would like to ask about the bakery.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center rounded-full bg-accent px-6 text-sm font-semibold text-white transition-colors hover:brightness-110"
            >
              Message the bakery
            </a>
          </div>
        </div>
      </section>
    </>
  )
}

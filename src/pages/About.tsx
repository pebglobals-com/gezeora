import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Network } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { ButtonLink } from '@/components/ui/Button'
import { BusinessIconMark } from '@/components/ui/BusinessIcon'
import { PageHero } from '@/components/ui/PageHero'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { SmartImage } from '@/components/ui/SmartImage'
import {
  businesses,
  businessHref,
  getBusiness,
  type Business,
} from '@/data/businesses'
import { group, pillars } from '@/data/group'
import { useSeo } from '@/hooks/useSeo'

function TreeCard({ business }: { business: Business }) {
  const live = business.status === 'live'
  const content = (
    <>
      <span
        className="grid size-10 place-items-center rounded-xl text-white"
        style={{ backgroundColor: business.accent.primary }}
      >
        <BusinessIconMark name={business.icon} className="size-5" />
      </span>
      <span className="mt-4 block font-display text-sm font-semibold leading-tight text-ink">
        {business.shortName}
      </span>
      <span className="mt-1 block text-xs text-ink/50">{business.category}</span>
      <span
        className={`mt-3 inline-block rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
          live ? 'bg-accent/10 text-accent' : 'bg-ink/[0.06] text-ink/50'
        }`}
      >
        {live ? 'Live' : 'Coming Soon'}
      </span>
    </>
  )

  const className =
    'flex h-full flex-col items-start rounded-2xl border border-ink/5 bg-white p-5 text-left shadow-soft transition-all duration-300'

  return (
    <div className="relative">
      <span
        aria-hidden
        className="mx-auto hidden h-6 w-px origin-top bg-accent/30 lg:block"
      />
      {live ? (
        <Link to={businessHref(business)} className={`${className} hover:-translate-y-1 hover:shadow-card motion-reduce:transition-none`}>
          {content}
        </Link>
      ) : (
        <div className={className}>{content}</div>
      )}
    </div>
  )
}

function FamilyTree() {
  return (
    <div className="mt-14 rounded-[2rem] border border-ink/5 bg-gradient-to-b from-white to-mist p-6 sm:p-10">
      <div className="mx-auto max-w-lg rounded-2xl border border-accent/15 bg-white p-6 text-center shadow-card">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-accent/10 text-accent">
          <Network className="size-6" aria-hidden />
        </span>
        <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
          Parent company
        </p>
        <h3 className="mt-2 font-display text-xl font-semibold text-ink">{group.name}</h3>
        <p className="mt-2 text-sm leading-relaxed text-ink/55">{group.mission}</p>
      </div>

      <motion.div
        aria-hidden
        initial={{ scaleY: 0 }}
        whileInView={{ scaleY: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.1 }}
        className="mx-auto mt-2 h-10 w-px origin-top bg-accent/35"
      />
      <motion.div
        aria-hidden
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, delay: 0.3 }}
        className="mx-auto hidden h-px w-[86%] origin-center bg-accent/30 lg:block"
      />
      <motion.div
        aria-hidden
        initial={{ scaleY: 0 }}
        whileInView={{ scaleY: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.7 }}
        className="mx-auto hidden h-6 w-px origin-top bg-accent/30 lg:block"
      />

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {businesses.map((business) => (
          <TreeCard key={business.slug} business={business} />
        ))}
      </div>
    </div>
  )
}

export default function About() {
  useSeo({
    title: `About us · ${group.name}`,
    description: `Learn about ${group.name}: our mission, vision, culture and the six businesses across Warri and Port Harcourt.`,
  })

  const location = useLocation()
  const fromSlug = (location.state as { fromBusiness?: string } | null)?.fromBusiness
  const fromBusiness = fromSlug ? getBusiness(fromSlug) : undefined

  return (
    <>
      <PageHero
        eyebrow="About Gezeora"
        title="One company, six businesses."
        description={`${group.name} produces healthy food products and offers exceptional services to customers in Warri and Port Harcourt.`}
        crumbs={[{ label: 'About' }]}
      >
        {fromBusiness && (
          <Link
            to={businessHref(fromBusiness)}
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-accent/20 px-4 text-sm font-semibold text-accent hover:bg-accent/5"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back to {fromBusiness.name}
          </Link>
        )}
      </PageHero>

      <section className="section-y bg-white">
        <div className="container-x grid items-center gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow">Who we are</p>
            <h2 className="mt-4 text-[clamp(2rem,3.8vw,3rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-ink">
              A Nigerian food group built around respect and quality.
            </h2>
            <p className="mt-5 leading-relaxed text-ink/60">
              Gezeora brings together bakery, rice wholesale, fishery and haulage under one group.
              Our businesses are based in Warri and Port Harcourt, and each one is guided by the
              same mission and culture.
            </p>
            <p className="mt-4 leading-relaxed text-ink/60">
              We focus on producing healthy food products and offering exceptional services to the
              people who choose us.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="grid grid-cols-2 gap-3">
              {[
                'hero/bread-brand-collection-banner',
                'production/bakery-mixers-with-flour',
                'hero/big-dad-bread-crate-display',
                'products/collection/big-dad-bread-package-collection',
              ].map((key, index) => (
                <div
                  key={key}
                  className={`overflow-hidden rounded-2xl bg-white shadow-soft ${
                    index === 0 ? 'col-span-2' : ''
                  }`}
                >
                  <SmartImage
                    imageKey={key}
                    alt="Gezeora bakery products and production"
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className={index === 0 ? 'aspect-[21/9] w-full object-cover' : 'aspect-square w-full object-cover'}
                  />
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section-y bg-mist">
        <div className="container-x">
          <SectionHeading
            align="center"
            eyebrow="Our purpose"
            title="What drives the group."
          />
          <div className="mx-auto mt-12 grid max-w-5xl gap-5 md:grid-cols-3">
            {pillars.map((pillar, index) => (
              <Reveal key={pillar.title} delay={index * 0.08}>
                <article className="h-full rounded-3xl border border-ink/5 bg-white p-7 shadow-soft">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
                    0{index + 1}
                  </p>
                  <h3 className="mt-3 font-display text-xl font-semibold text-ink">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink/60">{pillar.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y bg-white">
        <div className="container-x">
          <SectionHeading
            eyebrow="Our family"
            title="The Gezeora family tree."
            description="Six businesses under one group. Live businesses link through; the rest will open soon."
          />
          <FamilyTree />
        </div>
      </section>

      <section className="section-y bg-ink text-white">
        <div className="container-x grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <Reveal>
            <p className="eyebrow eyebrow-light">What we stand for</p>
            <h2 className="mt-4 max-w-2xl text-[clamp(2rem,3.8vw,3rem)] font-semibold leading-[1.06] tracking-[-0.03em]">
              {group.culture} Five values, one standard.
            </h2>
            <p className="mt-4 max-w-xl leading-relaxed text-white/60">
              Integrity, Innovative, Cleanliness, Ownership and Team Work shape how we work with
              our customers and with each other.
            </p>
          </Reveal>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <ButtonLink to="/values" variant="white" size="lg">
              Read our values
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink to="/businesses" variant="outlineLight" size="lg">
              Explore businesses
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  )
}

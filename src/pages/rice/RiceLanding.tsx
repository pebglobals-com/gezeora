import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { ArrowRight, ClipboardList, Handshake, Maximize2, MessageCircle, PackageCheck, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ButtonLink } from '@/components/ui/Button'
import { Lightbox } from '@/components/ui/Lightbox'
import { PageHero } from '@/components/ui/PageHero'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { SmartImage } from '@/components/ui/SmartImage'
import type { Business } from '@/data/businesses'
import type { GalleryImage } from '@/data/gallery'
import { riceHref } from '@/data/rice'
import { riceBrands, riceWarehouse } from '@/data/rice-gallery'
import { confirmedRiceProducts } from '@/data/rice-products'
import { useSeo } from '@/hooks/useSeo'

const steps = [
  {
    title: 'Enquire',
    body: 'Tell us what you need, your quantities and how you would like to receive it.',
    icon: MessageCircle,
  },
  {
    title: 'Get a quote',
    body: 'We reply with the current range, prices and available quantities.',
    icon: ClipboardList,
  },
  {
    title: 'Confirm and pay',
    body: 'Agree the order and payment arrangement with our team.',
    icon: Handshake,
  },
  {
    title: 'Collection or delivery',
    body: 'Collect by arrangement or have delivery confirmed for your location.',
    icon: PackageCheck,
  },
]

export function RiceLanding({ business }: { business: Business }) {
  useSeo({
    title: `${business.name} — Rice wholesale in Warri`,
    description: `Rice wholesale enquiries in Warri. Request the current range, quantities and prices from ${business.name}.`,
  })

  const [lightbox, setLightbox] = useState<{ items: GalleryImage[]; index: number } | null>(null)

  return (
    <>
      <PageHero
        eyebrow="Rice wholesale · Warri"
        title="Rice wholesale, handled with care."
        description={business.description}
        crumbs={[
          { label: 'Our businesses', to: '/businesses' },
          { label: business.shortName },
        ]}
      />

      <section className="relative overflow-hidden bg-gradient-to-b from-white to-[#FFF9EC]">
        <div aria-hidden className="pointer-events-none absolute -left-20 top-20 size-72 rounded-full bg-sun/10 blur-3xl" />
        <div className="container-x relative py-14 sm:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
                <ShieldCheck className="size-3.5" aria-hidden />
                Trade enquiries welcome
              </span>
              <h2 className="mt-6 text-[clamp(2rem,4vw,3.2rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink">
                Built for buyers who need volume and clear answers.
              </h2>
              <p className="mt-5 max-w-xl leading-relaxed text-ink/60">
                This is a wholesale business, not a retail shop. We work through quotes so you
                always know the current range, quantities and prices before you commit.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink to={riceHref(business, '/request-quote')} size="lg">
                  Request a quote
                  <ArrowRight className="size-4" aria-hidden />
                </ButtonLink>
                <ButtonLink to={riceHref(business, '/products')} variant="secondary" size="lg">
                  See our range
                </ButtonLink>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="relative">
                <div className="relative overflow-hidden rounded-[2rem] shadow-lifted">
                  <SmartImage
                    imageKey="rice-depot-warri/warehouse/warehouse-towering-aisle"
                    alt="Cross-section of towering rice bag stacks inside the Gezeora rice depot warehouse in Warri"
                    priority
                    sizes="(min-width: 1024px) 48vw, 100vw"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent"
                  />
                </div>
                <div className="absolute -bottom-5 left-5 rounded-2xl border border-white/70 bg-white/95 p-4 shadow-lifted backdrop-blur">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
                    Part of Gezeora
                  </p>
                  <p className="mt-1 font-display text-sm font-semibold text-ink">
                    One of six businesses
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-[#FFF9EC] py-14 sm:py-20">
        <div className="container-x grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Six businesses', 'Part of the Gezeora family'],
            ['Warri based', 'Serving customers in Warri'],
            ['Quote first', 'Range and prices confirmed with you'],
            ['Respect and Quality', 'The culture behind our work'],
          ].map(([title, body]) => (
            <Reveal key={title}>
              <div className="h-full rounded-2xl border border-accent/10 bg-white p-6 shadow-soft">
                <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/60">{body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section-y bg-white">
        <div className="container-x">
          <SectionHeading
            eyebrow="Our rice range"
            title="The range is shared on request."
            description="We publish only products whose details have been confirmed. Ask us for the current range and prices."
            action={
              <ButtonLink to={riceHref(business, '/products')} variant="secondary">
                View our range
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            }
          />
          {confirmedRiceProducts.length > 0 ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {confirmedRiceProducts.slice(0, 3).map((product) => (
                <article
                  key={product.id}
                  className="rounded-2xl border border-ink/5 bg-mist/60 p-6"
                >
                  <h3 className="font-display text-xl font-semibold text-ink">{product.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/60">{product.description}</p>
                  <Link
                    to={riceHref(business, '/products')}
                    className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent"
                  >
                    Add to quote
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <Reveal>
              <div className="mt-10 rounded-[2rem] border border-dashed border-accent/25 bg-[#FFFBF3] p-8 text-center sm:p-12">
                <p className="font-display text-xl font-semibold text-ink">
                  Request our current rice range and prices.
                </p>
                <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink/60">
                  Product details are published here once they are confirmed. Until then, our team
                  can send you the current range, pack sizes and prices directly.
                </p>
                <ButtonLink to={riceHref(business, '/request-quote')} className="mt-6">
                  Request the current range
                  <ArrowRight className="size-4" aria-hidden />
                </ButtonLink>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      <section className="section-y bg-[#FFF9EC]">
        <div className="container-x">
          <SectionHeading
            eyebrow="Rice brands"
            title="Rice brands we stock."
            description="A selection of the rice brands available through the depot. Ask our team for current stock, pack sizes and prices."
          />
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {riceBrands.map((brand, index) => (
              <Reveal key={brand.image} delay={(index % 4) * 0.05}>
                <button
                  type="button"
                  onClick={() => setLightbox({ items: riceBrands, index })}
                  aria-label={`View image: ${brand.caption}`}
                  className="group block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aqua focus-visible:ring-offset-2"
                >
                  <span className="relative block aspect-[3/4] overflow-hidden rounded-2xl border border-ink/5 bg-white shadow-soft">
                    <SmartImage
                      imageKey={brand.image}
                      alt={brand.alt}
                      sizes="(min-width: 1024px) 23vw, (min-width: 640px) 31vw, 50vw"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                    <span
                      aria-hidden
                      className="absolute right-3 top-3 grid size-8 place-items-center rounded-full border border-ink/10 bg-white/90 text-ink/60 opacity-0 shadow-soft backdrop-blur transition-opacity duration-300 group-hover:opacity-100"
                    >
                      <Maximize2 className="size-3.5" />
                    </span>
                  </span>
                  <span className="mt-3 block font-display text-sm font-semibold text-ink sm:text-base">
                    {brand.caption}
                  </span>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y bg-white">
        <div className="container-x">
          <SectionHeading
            eyebrow="Our warehouse"
            title="Inside the rice depot."
            description="A look at the rice stacks held at our Warri depot, from single-brand stock to mixed warehouse aisles."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {riceWarehouse.map((image, index) => (
              <Reveal key={image.image} delay={index * 0.06}>
                <button
                  type="button"
                  onClick={() => setLightbox({ items: riceWarehouse, index })}
                  aria-label={`View image: ${image.caption}`}
                  className="group relative block w-full overflow-hidden rounded-2xl border border-ink/5 bg-mist text-left shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aqua focus-visible:ring-offset-2"
                >
                  <span className="relative block aspect-[4/3] overflow-hidden">
                    <SmartImage
                      imageKey={image.image}
                      alt={image.alt}
                      sizes="(min-width: 640px) 50vw, 100vw"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                    <span
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/5 to-transparent"
                    />
                    <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-4 sm:p-5">
                      <span className="text-sm font-medium text-white sm:text-base">
                        {image.caption}
                      </span>
                      <span className="grid size-8 shrink-0 place-items-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur">
                        <Maximize2 className="size-3.5" aria-hidden />
                      </span>
                    </span>
                  </span>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y bg-mist">
        <div className="container-x">
          <SectionHeading
            align="center"
            eyebrow="How it works"
            title="How wholesale ordering works."
            description="Four straightforward steps from first enquiry to collection or delivery."
          />
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => {
              const Icon = step.icon
              return (
                <Reveal key={step.title} delay={index * 0.07}>
                  <div className="h-full rounded-3xl border border-ink/5 bg-white p-6 shadow-soft">
                    <span className="grid size-11 place-items-center rounded-2xl bg-accent text-white">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
                      Step 0{index + 1}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink/60">{step.body}</p>
                  </div>
                </Reveal>
              )
            })}
          </div>
          <div className="mt-10 text-center">
            <ButtonLink to={riceHref(business, '/request-quote')} size="lg">
              Start an enquiry
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="section-y bg-ink text-white">
        <div className="container-x flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div>
            <p className="eyebrow eyebrow-light">Get in touch</p>
            <h2 className="mt-4 max-w-2xl text-[clamp(2rem,3.8vw,3rem)] font-semibold leading-[1.06] tracking-[-0.03em]">
              Need a quote for rice in Warri?
            </h2>
            <p className="mt-4 max-w-xl leading-relaxed text-white/60">
              Use the quote form to tell us what you need, or see this business&apos;s contact page
              for details we have published.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ButtonLink to={riceHref(business, '/request-quote')} variant="white" size="lg">
              Request a quote
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink to={riceHref(business, '/contact')} variant="outlineLight" size="lg">
              Contact us
            </ButtonLink>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {lightbox && (
          <Lightbox
            key="rice-gallery-lightbox"
            items={lightbox.items}
            index={lightbox.index}
            onClose={() => setLightbox(null)}
            onIndexChange={(index) =>
              setLightbox((current) => (current ? { ...current, index } : current))
            }
          />
        )}
      </AnimatePresence>
    </>
  )
}

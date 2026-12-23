import { ArrowRight } from 'lucide-react'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { SmartImage } from '@/components/ui/SmartImage'
import { businesses, type Business } from '@/data/businesses'
import { siteUrl, type SiteId } from '@/lib/site'

function businessSite(business: Business): SiteId {
  return business.slug === 'big-dad-bakery-warri' ? 'bakery' : 'rice'
}

function displayTitle(business: Business): string {
  return business.slug === 'big-dad-bakery-warri'
    ? 'Gezeora Commercial Enterprise (Bakery And Confectionaries)'
    : 'Gezeora Commercial Enterprise (Rice Depot)'
}

function displayTagline(business: Business): string {
  return business.slug === 'big-dad-bakery-warri'
    ? 'Fresh Bread Baked Every Day'
    : business.tagline
}

export function BusinessesGrid() {
  return (
    <section id="businesses" className="section-y scroll-mt-24 bg-cream">
      <div className="container-x">
        <SectionHeading
          tone="heritage"
          eyebrow="Our businesses"
          title="Our businesses"
          description="Two businesses, each with its own site."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {businesses.map((business) => (
            <a
              key={business.slug}
              href={siteUrl(businessSite(business), '/')}
              aria-label={`Visit ${displayTitle(business)}`}
              className="group block overflow-hidden rounded-[1.75rem] border border-charcoal/10 bg-white shadow-card transition-shadow hover:shadow-lifted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
            >
              <div
                className={
                  business.slug === 'big-dad-bakery-warri'
                    ? 'aspect-[16/9] overflow-hidden bg-cream p-4 sm:p-5'
                    : 'aspect-[16/9] overflow-hidden'
                }
              >
                {business.images.keys[0] && (
                  <SmartImage
                    imageKey={business.images.keys[0]}
                    alt={business.images.alt}
                    sizes="(min-width: 1240px) 576px, (min-width: 1024px) calc((100vw - 88px) / 2), (min-width: 768px) calc((100vw - 72px) / 2), calc(100vw - 40px)"
                    className={
                      business.slug === 'big-dad-bakery-warri'
                        ? 'h-full w-full object-contain object-center'
                        : 'h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100'
                    }
                  />
                )}
              </div>
              <div className="p-6 sm:p-8" data-business={business.slug}>
                <h3 className="font-display text-2xl font-semibold leading-tight tracking-tight text-charcoal">
                  {displayTitle(business)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/65 sm:text-base">
                  {displayTagline(business)}
                </p>
                <span className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-wine px-5 text-sm font-semibold text-ivory transition-colors group-hover:bg-wine-800">
                  Visit
                  <ArrowRight className="size-4" aria-hidden />
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

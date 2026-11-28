import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'
import { ButtonAnchor, ButtonLink } from '@/components/ui/Button'
import { ToastViewport } from '@/components/ui/Toast'
import { Footer } from '@/components/layout/Footer'
import { WhatsAppButton } from '@/components/layout/WhatsAppButton'
import { BusinessSwitcher } from '@/components/layout/BusinessSwitcher'
import {
  businessFromPath,
  businessHref,
  whatsappHref,
  type Business,
} from '@/data/businesses'
import { cn } from '@/lib/utils'

export function BusinessLayout() {
  const { pathname } = useLocation()
  const business = businessFromPath(pathname)

  if (!business) return <Outlet />

  const ctaMessage =
    business.category === 'Bakery'
      ? `Hello ${business.name}, I would like to place an order.`
      : `Hello ${business.name}, I would like to request a quote.`
  const ctaHref = whatsappHref(business, ctaMessage)
  const ctaLabel = business.category === 'Bakery' ? 'Order Now' : 'Request a Quote'

  return (
    <div data-business={business.slug} className="flex min-h-svh flex-col">
      <div className="border-b border-ink/5 bg-ink text-white">
        <div className="container-x flex min-h-11 flex-wrap items-center justify-between gap-2 py-1.5">
          <div className="flex items-center gap-3">
            <Logo
              className="border-white/10 bg-white px-2 py-1 shadow-none"
              imgClassName="h-5 sm:h-6"
            />
            <span className="hidden text-xs text-white/40 sm:inline">|</span>
            <span className="hidden text-xs text-white/55 sm:inline">
              {business.category} · {business.city ?? 'Gezeora Group'}
            </span>
          </div>
          <Link
            to="/"
            className="inline-flex min-h-9 items-center gap-2 rounded-full px-3 text-xs font-semibold text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            Back to Gezeora Group
          </Link>
        </div>
      </div>

      <div className="sticky top-0 z-40 border-b border-ink/5 bg-white/90 backdrop-blur-xl">
        <div className="container-x flex min-h-16 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to={businessHref(business)}
              className="truncate font-display text-base font-semibold tracking-tight text-ink sm:text-lg"
            >
              {business.name}
            </Link>
            <BusinessSwitcher current={business} />
          </div>

          <nav aria-label={`${business.shortName} navigation`} className="hidden items-center gap-1 xl:flex">
            <Link
              to="/about"
              state={{ fromBusiness: business.slug }}
              className={cn(
                'rounded-full px-3 py-2 text-sm font-medium text-ink/60 transition-colors hover:bg-accent/[0.06] hover:text-accent',
                pathname === '/about' && 'text-accent',
              )}
            >
              About Gezeora
            </Link>
            <Link
              to="/values"
              state={{ fromBusiness: business.slug }}
              className={cn(
                'rounded-full px-3 py-2 text-sm font-medium text-ink/60 transition-colors hover:bg-accent/[0.06] hover:text-accent',
                pathname === '/values' && 'text-accent',
              )}
            >
              Our Values
            </Link>
          </nav>

          {ctaHref ? (
            <ButtonAnchor
              href={ctaHref}
              target="_blank"
              rel="noopener noreferrer"
              variant="primary"
              size="sm"
              className="hidden sm:inline-flex"
            >
              {ctaLabel}
              <ArrowRight className="size-4" aria-hidden />
            </ButtonAnchor>
          ) : (
            <ButtonLink to="/contact" variant="primary" size="sm" className="hidden sm:inline-flex">
              Contact Us
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          )}
        </div>

        <div className="container-x flex gap-1 overflow-x-auto pb-2 xl:hidden">
          <Link to="/about" state={{ fromBusiness: business.slug }} className="shrink-0 rounded-full bg-mist px-3 py-2 text-xs font-semibold text-ink/60">
            About Gezeora
          </Link>
          <Link to="/values" state={{ fromBusiness: business.slug }} className="shrink-0 rounded-full bg-mist px-3 py-2 text-xs font-semibold text-ink/60">
            Our Values
          </Link>
        </div>
      </div>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <Footer />
      <WhatsAppButton />
      <ToastViewport />
    </div>
  )
}

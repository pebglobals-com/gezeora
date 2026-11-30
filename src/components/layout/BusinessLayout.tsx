import { useMemo } from 'react'
import { ArrowLeft, ArrowRight, ShoppingBag } from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'
import { ButtonAnchor, ButtonLink } from '@/components/ui/Button'
import { ToastViewport } from '@/components/ui/Toast'
import { Footer } from '@/components/layout/Footer'
import { WhatsAppButton } from '@/components/layout/WhatsAppButton'
import { BusinessSwitcher } from '@/components/layout/BusinessSwitcher'
import { bakeryHref } from '@/data/bakery'
import {
  businessFromPath,
  businessHref,
  whatsappHref,
} from '@/data/businesses'
import { riceHref } from '@/data/rice'
import { useBakeryCartCount } from '@/store/cart'
import { useJsonLd } from '@/hooks/useJsonLd'
import { businessJsonLd } from '@/lib/jsonld'
import { cn } from '@/lib/utils'

export function BusinessLayout() {
  const { pathname } = useLocation()
  const business = businessFromPath(pathname)
  const cartCount = useBakeryCartCount()
  const structured = useMemo(
    () => (business ? businessJsonLd(business) : {}),
    [business],
  )
  useJsonLd(structured)

  if (!business) return <Outlet />

  const isBakery = business.slug === 'big-dad-bakery-warri'
  const isRice = business.slug === 'rice-wholesale-warri'
  const links = isBakery
    ? [
        { label: 'Shop', to: bakeryHref('/shop') },
        { label: 'Gallery', to: bakeryHref('/gallery') },
        { label: 'Contact', to: bakeryHref('/contact') },
      ]
    : isRice
      ? [
          { label: 'Our Rice Range', to: riceHref(business, '/products') },
          { label: 'Request a Quote', to: riceHref(business, '/request-quote') },
          { label: 'Contact', to: riceHref(business, '/contact') },
        ]
      : []
  const ctaHref =
    isBakery || isRice
      ? null
      : whatsappHref(business, `Hello ${business.name}, I would like to request a quote.`)
  const ctaLabel = isBakery ? 'Order Now' : 'Request a Quote'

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
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  'rounded-full px-3 py-2 text-sm font-medium text-ink/60 transition-colors hover:bg-accent/[0.06] hover:text-accent',
                  pathname === link.to && 'bg-accent/[0.08] font-semibold text-accent',
                )}
              >
                {link.label}
              </Link>
            ))}
            <span aria-hidden className="mx-2 h-4 w-px bg-ink/10" />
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

          <div className="flex items-center gap-2">
            {isBakery && (
              <Link
                to={bakeryHref('/cart')}
                aria-label={`Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
                className="relative grid size-11 place-items-center rounded-full border border-ink/10 bg-white text-ink/70 transition-colors hover:border-accent/30 hover:text-accent"
              >
                <ShoppingBag className="size-5" aria-hidden />
                {cartCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-flame px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}

            {isBakery ? (
              <ButtonLink to={bakeryHref('/shop')} variant="primary" size="sm" className="hidden sm:inline-flex">
                {ctaLabel}
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            ) : isRice ? (
              <ButtonLink
                to={riceHref(business, '/request-quote')}
                variant="primary"
                size="sm"
                className="hidden sm:inline-flex"
              >
                {ctaLabel}
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            ) : ctaHref ? (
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
        </div>

        <div className="container-x flex gap-1 overflow-x-auto pb-2 xl:hidden">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={cn(
                'shrink-0 rounded-full px-3 py-2 text-xs font-semibold',
                pathname === link.to ? 'bg-accent/10 text-accent' : 'bg-mist text-ink/60',
              )}
            >
              {link.label}
            </Link>
          ))}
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

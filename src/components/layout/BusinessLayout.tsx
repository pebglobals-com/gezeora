import { useMemo, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, ShoppingBag } from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'
import { ButtonAnchor, ButtonLink } from '@/components/ui/Button'
import { ToastViewport } from '@/components/ui/Toast'
import { Footer } from '@/components/layout/Footer'
import { WhatsAppButton } from '@/components/layout/WhatsAppButton'
import { bakeryHref } from '@/data/bakery'
import {
  branchRegionSlug,
  businessDisplayName,
  businessHref,
  businessShortDisplayName,
  waHref,
  type Business,
} from '@/data/businesses'
import { riceHref } from '@/data/rice'
import { useBakeryCartCount } from '@/store/cart'
import { useRiceQuoteStore } from '@/store/quote'
import { useJsonLd } from '@/hooks/useJsonLd'
import { businessJsonLd } from '@/lib/jsonld'
import { siteUrl } from '@/lib/site'
import { cn } from '@/lib/utils'

/**
 * Business (bakery and rice) two-tier header height at desktop widths,
 * derived from the classes below (Tailwind generated-CSS order makes
 * py-2/h-9 win over the conflicting py-1/h-6 passed to Logo, as built):
 * - utility strip: logo row 54px (img h-9 36px + py-2 16px + border 2px)
 *   + container py-1.5 (12px) = 66px, + border-b 1px = 67px
 * - nav bar: min-h-16 (64px) + border-b 1px = 65px
 * Total 132px. Between 1180px and 1279px the mobile pill row is also
 * visible (pill 32px + pb-2 8px = 40px), totalling 172px.
 * The business heroes consume these via HeroGallery's header offset
 * props so the header and heroes cannot drift apart.
 */
export const BUSINESS_HEADER_H = 132
export const BUSINESS_HEADER_H_NARROW = 172
export const BAKERY_HEADER_H = BUSINESS_HEADER_H
export const BAKERY_HEADER_H_NARROW = BUSINESS_HEADER_H_NARROW

export function BusinessLayout({ business }: { business: Business }) {
  const { pathname } = useLocation()
  const cartCount = useBakeryCartCount()
  const riceCartCount = useRiceQuoteStore((state) =>
    state.lines.reduce((total, line) => total + line.quantity, 0),
  )
  const regionSlug = pathname.startsWith('/contact/')
    ? pathname.split('/')[2]
    : undefined
  const regionBranch = regionSlug
    ? business.branches.find((branch) => branchRegionSlug(branch) === regionSlug)
    : undefined
  const structured = useMemo(
    () => businessJsonLd(business, regionBranch),
    [business, regionBranch],
  )
  useJsonLd(structured)

  const isBakery = business.slug === 'big-dad-bakery-warri'
  const isRice = business.slug === 'rice-wholesale-warri'
  const isMaster = isBakery || isRice
  const activeCartCount = isBakery ? cartCount : riceCartCount
  const links = isBakery
    ? [
        { label: 'Home', to: bakeryHref() },
        { label: 'Shop', to: bakeryHref('/shop') },
        { label: 'Gallery', to: bakeryHref('/gallery') },
        { label: 'Contact', to: bakeryHref('/contact') },
      ]
    : isRice
      ? [
          { label: 'Home', to: riceHref(business) },
          { label: 'Our Rice Range', to: riceHref(business, '/products') },
          { label: 'Place Your Order', to: riceHref(business, '/order') },
          { label: 'Contact', to: riceHref(business, '/contact') },
        ]
      : []
  const ctaHref =
    isBakery || isRice
      ? null
      : waHref(business, `Hello ${businessDisplayName(business)}, I would like to place an order.`)
  const ctaLabel = isBakery ? 'Order Now' : 'Place Your Order'

  return (
    <div
      data-business={business.slug}
      className={cn('flex min-h-svh flex-col', (isBakery || isRice) && 'bg-ivory text-charcoal')}
      style={
        isBakery || isRice
          ? ({
              '--bakery-header-h': `${BUSINESS_HEADER_H}px`,
              '--bakery-header-h-narrow': `${BUSINESS_HEADER_H_NARROW}px`,
            } as CSSProperties)
          : undefined
      }
    >
      <div
        className={
          isMaster
            ? 'border-b border-gold/20 bg-wine-900 text-ivory'
            : 'border-b border-ink/5 bg-ink text-white'
        }
      >
        <div className="container-x flex min-h-11 flex-wrap items-center justify-between gap-2 py-1.5">
          <div className="flex items-center gap-3">
            <Logo
              className="border-white/10 bg-white px-2 py-1 shadow-none"
              imgClassName="h-5 sm:h-6"
            />
            <span
              className={cn(
                'hidden text-xs sm:inline',
                isMaster ? 'text-gold-light/60' : 'text-white/40',
              )}
            >
              |
            </span>
            <span
              className={cn(
                'hidden text-xs sm:inline',
                isMaster ? 'text-ivory/70' : 'text-white/55',
              )}
            >
              {isMaster ? business.category : `${business.category} · ${business.city ?? 'Gezeora Group'}`}
            </span>
          </div>
          <a
            href={siteUrl('group', '/')}
            className={cn(
              'inline-flex min-h-9 items-center gap-2 rounded-full px-3 text-xs font-semibold transition-colors hover:bg-white/10',
              isMaster ? 'text-ivory/85 hover:text-gold-light' : 'text-white/80 hover:text-white',
            )}
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            Gezeora Group
          </a>
        </div>
      </div>

      <div
        className={cn(
          'sticky top-0 z-40 border-b backdrop-blur-xl',
          isMaster ? 'border-gold/30 bg-ivory/95' : 'border-ink/5 bg-white/90',
        )}
      >
        <div className="container-x flex min-h-16 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to={businessHref(business)}
              className={cn(
                'truncate rounded-full font-display text-base font-semibold tracking-tight sm:text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory',
                isMaster ? 'text-wine-900' : 'text-ink',
              )}
            >
              {businessDisplayName(business)}
            </Link>
          </div>

          <nav aria-label={`${businessShortDisplayName(business)} navigation`} className="hidden items-center gap-1 xl:flex">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  isMaster
                    ? 'rounded-full px-3 py-2 text-sm font-medium text-charcoal/65 transition-colors hover:bg-wine/[0.07] hover:text-wine'
                    : 'rounded-full px-3 py-2 text-sm font-medium text-ink/60 transition-colors hover:bg-accent/[0.06] hover:text-accent',
                  pathname === link.to &&
                    (isMaster
                      ? 'bg-wine/[0.08] font-semibold text-wine'
                      : 'bg-accent/[0.08] font-semibold text-accent'),
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {(isBakery || isRice) && (
              <Link
                to={isBakery ? bakeryHref('/cart') : riceHref(business, '/cart')}
                aria-label={`Cart, ${activeCartCount} ${activeCartCount === 1 ? 'item' : 'items'}`}
                className={
                  isMaster
                    ? 'relative grid size-11 place-items-center rounded-full border border-gold/40 bg-white text-wine transition-colors hover:border-wine/40 hover:text-wine-800'
                    : 'relative grid size-11 place-items-center rounded-full border border-ink/10 bg-white text-ink/70 transition-colors hover:border-accent/30 hover:text-accent'
                }
              >
                <ShoppingBag className="size-5" aria-hidden />
                {activeCartCount > 0 && (
                  <span
                    className={cn(
                      'absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none',
                      isMaster ? 'bg-wine text-ivory' : 'bg-flame text-white',
                    )}
                  >
                    {activeCartCount}
                  </span>
                )}
              </Link>
            )}

            {isBakery ? (
              <ButtonLink to={bakeryHref('/shop')} variant="wine" size="sm" className="hidden sm:inline-flex">
                {ctaLabel}
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            ) : isRice ? (
              <ButtonLink
                to={riceHref(business, '/order')}
                variant="wine"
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
                pathname === link.to
                  ? isMaster
                    ? 'bg-wine text-ivory'
                    : 'bg-accent/10 text-accent'
                  : isMaster
                    ? 'bg-cream text-charcoal/70'
                    : 'bg-mist text-ink/60',
              )}
            >
              {link.label}
            </Link>
          ))}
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

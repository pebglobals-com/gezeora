import { ArrowUp, ArrowUpRight, Clock3, Mail, MapPin, Phone } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'
import {
  addressLines,
  addressLinesFor,
  businessDisplayName,
  businessDisplayTagline,
  businessFromPath,
  businesses,
  formatPhone,
  regionsForBusiness,
  telHref,
  telHrefFor,
  waHref,
  waHrefFor,
} from '@/data/businesses'
import { bakery } from '@/data/bakery'
import { group } from '@/data/group'
import { riceBusiness } from '@/data/rice'
import { getSite, siteUrl } from '@/lib/site'
import { cn } from '@/lib/utils'

const groupLinks = [
  { label: 'About Gezeora', to: '/about' },
  { label: 'Our Values', to: '/values' },
  { label: 'All Businesses', to: '/businesses' },
  { label: 'Contact', to: '/contact' },
  { label: 'Privacy policy', to: '/privacy' },
  { label: 'Terms and conditions', to: '/terms' },
]

export function Footer() {
  const { pathname } = useLocation()
  const site = getSite()
  const business =
    businessFromPath(pathname) ??
    (site === 'bakery' ? bakery : site === 'rice' ? riceBusiness : undefined)
  const isBakery = business?.slug === 'big-dad-bakery-warri'
  const isMaster = isBakery || business?.slug === 'rice-wholesale-warri'
  const isBusinessHome = Boolean(business) && pathname === '/'
  const phoneHref = business ? telHref(business) : null
  const phone = business ? formatPhone(business.contact.phone) : null
  const wa = business ? waHref(business) : null
  const lines = business ? addressLines(business) : []

  const backToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <footer
      className={cn(
        'border-t border-white/10 text-white/70',
        isMaster ? 'bg-wine-900' : business ? 'bg-ink' : 'bg-charcoal',
      )}
    >
      <div className="container-x py-16 lg:py-20">
        {business && (
          <div className="mb-12 rounded-3xl border border-white/10 bg-white/[0.04] p-6 lg:p-8">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <p
                  className={cn(
                    'text-[11px] font-bold uppercase tracking-[0.2em]',
                    isMaster ? 'text-gold-light' : 'text-accent-2',
                  )}
                >
                  You are viewing
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-white">
                  {site === 'group' ? business.name : businessDisplayName(business)}
                </h2>
                <p className="mt-1 text-sm text-white/55">
                  {site === 'group' ? business.tagline : businessDisplayTagline(business)}
                </p>
              </div>
              {isBusinessHome ? (
                <div className="max-w-sm">
                  <p className="text-sm leading-relaxed text-white/70">
                    You can find our address, phone, opening hours and email on our contact
                    page.
                  </p>
                  <Link
                    to="/contact"
                    className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-5 text-sm font-bold text-wine-900 transition-colors hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-wine-900"
                  >
                    Contact us
                    <ArrowUpRight className="size-4" aria-hidden />
                  </Link>
                </div>
              ) : site === 'group' ? (
              <div className="grid gap-2 text-sm text-white/70">
                {business.city && (
                  <p className="flex items-center gap-2">
                    <MapPin className="size-4 text-accent-2" aria-hidden />
                    {business.city}
                  </p>
                )}
                {lines.length > 0 && (
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-accent-2" aria-hidden />
                    {lines.join(', ')}
                  </p>
                )}
                {phoneHref && phone && (
                  <a href={phoneHref} className="flex items-center gap-2 hover:text-white">
                    <Phone className="size-4 text-accent-2" aria-hidden />
                    {phone}
                  </a>
                )}
                {business.contact.email && (
                  <a
                    href={`mailto:${business.contact.email}`}
                    className="flex items-center gap-2 hover:text-white"
                  >
                    <Mail className="size-4 text-accent-2" aria-hidden />
                    {business.contact.email}
                  </a>
                )}
                {wa && (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 hover:text-white"
                  >
                    <ArrowUpRight className="size-4 text-accent-2" aria-hidden />
                    Chat on WhatsApp
                  </a>
                )}
                {business.contact.hours && (
                  <p className="flex items-center gap-2">
                    <Clock3 className="size-4 text-accent-2" aria-hidden />
                    {business.contact.hours}
                  </p>
                )}
              </div>
              ) : (
              <div className="grid gap-6 sm:grid-cols-2">
                {regionsForBusiness(business).map(({ branch }) => {
                  const branchPhoneHref = telHrefFor(branch.phone)
                  const branchPhone = formatPhone(branch.phone)
                  const branchWa = waHrefFor(branch.whatsapp)
                  const branchLines = addressLinesFor(branch.address)
                  return (
                    <div key={branch.label} className="grid content-start gap-2 text-sm text-white/70">
                      <h3
                        className={cn(
                          'text-xs font-bold uppercase tracking-[0.18em]',
                          isMaster ? 'text-gold-light' : 'text-accent-2',
                        )}
                      >
                        {branch.city}
                      </h3>
                      {branchLines.length > 0 && (
                        <p className="flex items-start gap-2">
                          <MapPin className="mt-0.5 size-4 shrink-0 text-accent-2" aria-hidden />
                          {branchLines.join(', ')}
                        </p>
                      )}
                      {branchPhoneHref && branchPhone && (
                        <a href={branchPhoneHref} className="flex items-center gap-2 hover:text-white">
                          <Phone className="size-4 text-accent-2" aria-hidden />
                          {branchPhone}
                        </a>
                      )}
                      {branch.email && (
                        <a
                          href={`mailto:${branch.email}`}
                          className="flex items-center gap-2 hover:text-white"
                        >
                          <Mail className="size-4 text-accent-2" aria-hidden />
                          {branch.email}
                        </a>
                      )}
                      {branchWa && (
                        <a
                          href={branchWa}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 hover:text-white"
                        >
                          <ArrowUpRight className="size-4 text-accent-2" aria-hidden />
                          Chat on WhatsApp
                        </a>
                      )}
                      {branch.hours && (
                        <p className="flex items-center gap-2">
                          <Clock3 className="size-4 text-accent-2" aria-hidden />
                          {branch.hours}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
              )}            </div>
          </div>
        )}

        <div
          className={cn(
            'grid gap-12',
            business ? 'lg:grid-cols-[1.3fr_0.8fr_1fr]' : 'lg:grid-cols-[1.3fr_0.8fr_1.1fr_0.9fr]',
          )}
        >
          <div>
            <Logo />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/55">{group.mission}</p>
            <p className="mt-4 font-display text-sm font-semibold text-white/80">
              {group.culture}
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <h3
              className={cn(
                'text-xs font-semibold uppercase tracking-[0.2em]',
                business && !isMaster ? 'text-white/40' : 'text-gold-light/80',
              )}
            >
              Gezeora
            </h3>
            <ul className="mt-4 space-y-2.5">
              {business ? (
                <li>
                  <a
                    href={siteUrl('group', '/')}
                    className="text-sm text-white/65 transition-colors hover:text-white"
                  >
                    Gezeora Group
                  </a>
                </li>
              ) : (
                groupLinks.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-white/65 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))
              )}
            </ul>
          </nav>

          {!business && (
          <nav aria-label="Footer businesses navigation">
            <h3
              className={cn(
                'text-xs font-semibold uppercase tracking-[0.2em]',
                business && !isMaster ? 'text-white/40' : 'text-gold-light/80',
              )}
            >
              Our Businesses
            </h3>
            <ul className="mt-4 grid gap-2.5">
              {businesses.map((item) => {
                // Business sites live on their own subdomains; link there
                // directly (on preview hosts siteUrl keeps it same-origin).
                const href = siteUrl(
                  item.slug === 'big-dad-bakery-warri' ? 'bakery' : 'rice',
                  '/',
                )
                const label =
                  item.slug === 'big-dad-bakery-warri'
                    ? 'Bakery and Confectioneries'
                    : 'Rice Depot'
                return (
                  <li key={item.slug}>
                    {href.startsWith('http') ? (
                      <a
                        href={href}
                        className="text-sm text-white/65 transition-colors hover:text-white"
                      >
                        {label}
                      </a>
                    ) : (
                      <Link
                        to={href}
                        className="text-sm text-white/65 transition-colors hover:text-white"
                      >
                        {label}
                      </Link>
                    )}
                  </li>
                )
              })}
            </ul>
          </nav>
          )}

          <div>
            <h3
              className={cn(
                'text-xs font-semibold uppercase tracking-[0.2em]',
                business && !isMaster ? 'text-white/40' : 'text-gold-light/80',
              )}
            >
              Contact
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-white/60">
              {business
                ? 'Contact this business or send it an enquiry.'
                : 'Find contact details for every Gezeora business or send a general enquiry.'}
            </p>
            {!business && (
              <a
                href={`mailto:${group.email}`}
                className="mt-3 inline-flex items-center gap-2 text-sm text-white/65 transition-colors hover:text-gold-light"
              >
                <Mail className="size-4 text-gold-light" aria-hidden />
                {group.email}
              </a>
            )}
            <Link
              to="/contact"
              className={cn(
                'mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold transition-colors',
                business && !isMaster
                  ? 'border-white/20 text-white hover:border-white/50'
                  : 'border-gold/30 text-ivory hover:border-gold-light',
              )}
            >
              Contact
              <ArrowUpRight className="size-4" aria-hidden />
            </Link>
            <button
              type="button"
              onClick={backToTop}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white/80 transition-colors hover:border-white/35 hover:text-white"
            >
              <ArrowUp className="size-4" aria-hidden />
              Back to top
            </button>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row sm:items-center">
          <div>
            <p>
              © {new Date().getFullYear()} {group.name}. All rights reserved.
            </p>
            <p className="mt-1 text-white/30">{group.footerLine}</p>
          </div>
          <nav aria-label="Legal navigation" className="flex flex-wrap gap-4">
            {business ? (
              <>
                <a href={siteUrl('group', '/privacy')} className="transition-colors hover:text-white">
                  Privacy policy
                </a>
                <a href={siteUrl('group', '/terms')} className="transition-colors hover:text-white">
                  Terms and conditions
                </a>
              </>
            ) : (
              <>
                <Link to="/privacy" className="transition-colors hover:text-white">
                  Privacy policy
                </Link>
                <Link to="/terms" className="transition-colors hover:text-white">
                  Terms and conditions
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </footer>
  )
}

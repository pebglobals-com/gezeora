import { ArrowUp, ArrowUpRight, Clock3, MapPin, Phone } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'
import { businessFromPath, businessHref, businesses, whatsappHref } from '@/data/businesses'
import { group, waLink } from '@/data/group'

const groupLinks = [
  { label: 'About Gezeora', to: '/about' },
  { label: 'Our Values', to: '/values' },
  { label: 'All Businesses', to: '/businesses' },
  { label: 'Contact', to: '/contact' },
]

export function Footer() {
  const { pathname } = useLocation()
  const business = businessFromPath(pathname)
  const businessWa = business ? whatsappHref(business) : null
  const contactAddressLines = business?.addressLines ?? group.contact.addressLines
  const contactPhoneHref = business?.phoneHref ?? group.contact.phoneHref
  const contactPhoneDisplay = business?.phoneDisplay ?? group.contact.phoneDisplay
  const contactHours = business?.hours ?? group.contact.hours
  const contactWa = businessWa ?? waLink()

  const backToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <footer className="border-t border-white/10 bg-ink text-white/70">
      <div className="container-x py-16 lg:py-20">
        {business && (
          <div className="mb-12 rounded-3xl border border-white/10 bg-white/[0.04] p-6 lg:p-8">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent-2">
                  You are viewing
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-white">
                  {business.name}
                </h2>
                <p className="mt-1 text-sm text-white/55">{business.tagline}</p>
              </div>
              <div className="grid gap-2 text-sm text-white/70">
                {business.city && (
                  <p className="flex items-center gap-2">
                    <MapPin className="size-4 text-accent-2" aria-hidden />
                    {business.city}
                  </p>
                )}
                {business.phoneHref && business.phoneDisplay && (
                  <a href={business.phoneHref} className="flex items-center gap-2 hover:text-white">
                    <Phone className="size-4 text-accent-2" aria-hidden />
                    {business.phoneDisplay}
                  </a>
                )}
                {businessWa && (
                  <a
                    href={businessWa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 hover:text-white"
                  >
                    <ArrowUpRight className="size-4 text-accent-2" aria-hidden />
                    Chat on WhatsApp
                  </a>
                )}
                {business.hours && (
                  <p className="flex items-center gap-2">
                    <Clock3 className="size-4 text-accent-2" aria-hidden />
                    {business.hours}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-12 lg:grid-cols-[1.3fr_0.8fr_1.1fr_0.9fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/55">{group.mission}</p>
            <p className="mt-4 font-display text-sm font-semibold text-white/80">
              {group.culture}
            </p>
          </div>

          <nav aria-label="Footer group navigation">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">
              Gezeora
            </h3>
            <ul className="mt-4 space-y-2.5">
              {groupLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sm text-white/65 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Footer businesses navigation">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">
              Our Businesses
            </h3>
            <ul className="mt-4 grid gap-2.5">
              {businesses.map((item) => (
                <li key={item.slug}>
                  <Link
                    to={businessHref(item)}
                    className="text-sm text-white/65 transition-colors hover:text-white"
                  >
                    {item.shortName}
                    {item.status === 'coming-soon' && (
                      <span className="ml-2 text-[10px] uppercase tracking-wide text-white/35">
                        Coming Soon
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">
              Visit &amp; Contact
            </h3>
            <address className="mt-4 not-italic text-sm leading-relaxed text-white/65">
              {contactAddressLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
            <a
              href={contactPhoneHref}
              className="mt-3 inline-flex items-center gap-2 text-sm text-white/80 transition-colors hover:text-white"
            >
              <Phone className="size-4 text-aqua" aria-hidden />
              {contactPhoneDisplay}
            </a>
            <p className="mt-2 flex items-center gap-2 text-sm text-white/65">
              <Clock3 className="size-4 text-aqua" aria-hidden />
              {contactHours}
            </p>
            <a
              href={contactWa}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-sm text-white/80 transition-colors hover:text-white"
            >
              Chat on WhatsApp
              <ArrowUpRight className="size-4 text-aqua" aria-hidden />
            </a>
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
            <Link to="/privacy" className="transition-colors hover:text-white">
              Privacy policy
            </Link>
            <Link to="/terms" className="transition-colors hover:text-white">
              Terms and conditions
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}

import { ArrowUp, ArrowUpRight, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'
import { RatingStars } from '@/components/ui/RatingStars'
import { navLinks, site, waLink } from '@/data/site'

export function Footer() {
  const backToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <footer className="border-t border-white/10 bg-ink text-white/70">
      <div className="container-x py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_0.7fr_1fr_0.9fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/55">{site.mission}</p>
            <div className="mt-5 flex items-center gap-3">
              <RatingStars rating={site.contact.rating} />
              <span className="text-sm text-white/60">
                {site.contact.rating} / 5 · {site.contact.reviewCount} reviews
              </span>
            </div>
          </div>

          <nav aria-label="Footer navigation">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5">
              {navLinks.map((link) => (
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

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">
              Visit
            </h3>
            <address className="mt-4 not-italic text-sm leading-relaxed text-white/65">
              <p>{site.contact.address.line1}</p>
              <p>{site.contact.address.line2}</p>
              <p>{site.contact.address.line3}</p>
            </address>
            <a
              href={site.contact.phoneHref}
              className="mt-3 inline-flex items-center gap-2 text-sm text-white/80 transition-colors hover:text-white"
            >
              <Phone className="size-4 text-aqua" aria-hidden />
              {site.contact.phoneDisplay}
            </a>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">
              Hours &amp; Orders
            </h3>
            <p className="mt-4 text-sm text-white/65">{site.contact.hours}</p>
            <div className="mt-3 space-y-2">
              <a
                href={waLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-white/80 transition-colors hover:text-white"
              >
                Order on WhatsApp
                <ArrowUpRight className="size-4 text-aqua" aria-hidden />
              </a>
              <a
                href={waLink('Hello Gezeora, I would like a wholesale quote.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-white/80 transition-colors hover:text-white"
              >
                Wholesale enquiries
                <ArrowUpRight className="size-4 text-aqua" aria-hidden />
              </a>
            </div>
            <button
              onClick={backToTop}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white/80 transition-colors hover:border-white/35 hover:text-white"
            >
              <ArrowUp className="size-4" aria-hidden />
              Back to top
            </button>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <p className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-aqua" aria-hidden />
            {site.culture}
          </p>
        </div>
      </div>
    </footer>
  )
}

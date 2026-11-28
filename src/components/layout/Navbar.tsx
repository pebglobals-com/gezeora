import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { ArrowRight, ChevronDown, ChevronRight, Menu, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'
import { BusinessIconMark } from '@/components/ui/BusinessIcon'
import { ButtonLink } from '@/components/ui/Button'
import {
  businessCategories,
  businessHref,
  businesses,
  type BusinessCategory,
} from '@/data/businesses'
import { group } from '@/data/group'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { easeOut, fadeUp, stagger } from '@/lib/motion'
import { cn } from '@/lib/utils'

const groupLinks = [
  { key: 'home', label: 'Home', to: '/' },
  { key: 'about', label: 'About', to: '/about' },
  { key: 'values', label: 'Values', to: '/values' },
]

function isPathActive(pathname: string, to: string) {
  return to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`)
}

function BusinessTile({ slug }: { slug: string }) {
  const business = businesses.find((item) => item.slug === slug)
  if (!business) return null
  const live = business.status === 'live'

  return (
    <Link
      to={businessHref(business)}
      className="group flex gap-3 rounded-2xl border border-ink/5 bg-white p-3.5 shadow-[0_1px_2px_rgba(11,21,48,0.03)] transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/25 hover:shadow-card motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <span
        className="grid size-10 shrink-0 place-items-center rounded-xl text-white"
        style={{ backgroundColor: business.accent.primary }}
      >
        <BusinessIconMark name={business.icon} className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-display text-sm font-semibold leading-tight text-ink">
            {business.shortName}
          </span>
          {business.city && (
            <span className="rounded-full bg-ink/[0.05] px-2 py-0.5 text-[10px] font-semibold text-ink/55">
              {business.city}
            </span>
          )}
          {!live && (
            <span className="rounded-full bg-sun/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#946000]">
              Coming Soon
            </span>
          )}
        </span>
        <span className="mt-1 block text-xs leading-snug text-ink/55">{business.tagline}</span>
      </span>
      <ChevronRight
        className="mt-2 size-4 shrink-0 text-ink/25 transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
        aria-hidden
      />
    </Link>
  )
}

function MegaPanel({ onNavigate }: { onNavigate: () => void }) {
  return (
    <motion.div
      key="mega"
      id="businesses-mega-menu"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.24, ease: easeOut }}
      className="absolute inset-x-0 top-full border-y border-ink/5 bg-white/95 shadow-[0_24px_60px_-24px_rgba(11,21,48,0.3)] backdrop-blur-xl"
    >
      <div className="container-x py-8">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4"
        >
          {businessCategories.map((category: BusinessCategory) => (
            <motion.div key={category} variants={fadeUp}>
              <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
                {category}
              </p>
              <div className="space-y-2.5">
                {businesses
                  .filter((business) => business.category === category)
                  .map((business) => (
                    <div key={business.slug} onClick={onNavigate}>
                      <BusinessTile slug={business.slug} />
                    </div>
                  ))}
              </div>
            </motion.div>
          ))}
        </motion.div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-ink/5 pt-5">
          <p className="text-xs text-ink/50">
            Six businesses across Warri and Port Harcourt.
          </p>
          <Link
            to="/businesses"
            onClick={onNavigate}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-royal-900"
          >
            View all businesses
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    </motion.div>
  )
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [megaOpen, setMegaOpen] = useState(false)
  const [megaLocked, setMegaLocked] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [accordionOpen, setAccordionOpen] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  const { scrollY } = useScroll()
  const location = useLocation()
  const megaWrapRef = useRef<HTMLDivElement>(null)
  const megaPanelRef = useRef<HTMLDivElement>(null)
  const mobileRef = useRef<HTMLDivElement>(null)
  const businessesTriggerRef = useRef<HTMLButtonElement>(null)

  useMotionValueEvent(scrollY, 'change', (value) => setScrolled(value > 10))

  const closeMega = useCallback(() => {
    setMegaOpen(false)
    setMegaLocked(false)
  }, [])

  const closeMobile = useCallback(() => setMobileOpen(false), [])

  useFocusTrap(megaOpen && megaLocked, megaPanelRef, closeMega)
  useFocusTrap(mobileOpen, mobileRef, closeMobile)

  useEffect(() => {
    closeMega()
    setMobileOpen(false)
    setHovered(null)
  }, [location.pathname, location.hash, closeMega])

  useEffect(() => {
    if (!megaOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (!megaWrapRef.current?.contains(event.target as Node)) closeMega()
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [megaOpen, closeMega])

  useEffect(() => {
    if (!mobileOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [mobileOpen])

  useEffect(() => {
    if (megaOpen || !megaLocked) return
    businessesTriggerRef.current?.focus()
  }, [megaOpen, megaLocked])

  const activeKey =
    location.pathname.startsWith('/businesses') || location.pathname === '/businesses'
      ? 'businesses'
      : groupLinks.find((link) => isPathActive(location.pathname, link.to))?.key ??
        (isPathActive(location.pathname, '/contact') ? 'contact' : null)
  const highlighted = hovered ?? activeKey

  const toggleMega = () => {
    if (megaOpen && megaLocked) {
      closeMega()
      return
    }
    setMegaLocked(true)
    setMegaOpen(true)
  }

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-50 transition-all duration-300',
          scrolled || megaOpen
            ? 'border-b border-ink/5 bg-white/90 shadow-soft backdrop-blur-xl'
            : 'bg-mist/70 backdrop-blur-md',
        )}
      >
        <div className="container-x flex h-16 items-center justify-between gap-3 sm:h-20">
          <Logo priority />

          <nav aria-label="Main navigation" className="hidden items-center gap-0.5 lg:flex">
            {groupLinks.map((link) => {
              const active = isPathActive(location.pathname, link.to)
              return (
                <Link
                  key={link.key}
                  to={link.to}
                  onMouseEnter={() => setHovered(link.key)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(link.key)}
                  onBlur={() => setHovered(null)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative rounded-full px-3 py-2 text-sm font-medium text-ink/65 transition-colors hover:text-ink',
                    active && 'font-semibold text-ink',
                  )}
                >
                  {highlighted === link.key && (
                    <motion.span
                      layoutId="nav-indicator"
                      aria-hidden
                      className="absolute inset-0 rounded-full bg-accent/[0.07]"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </Link>
              )
            })}

            <div
              ref={megaWrapRef}
              className="relative"
              onMouseEnter={() => {
                if (!megaLocked) setMegaOpen(true)
              }}
              onMouseLeave={() => {
                if (!megaLocked) setMegaOpen(false)
              }}
            >
              <button
                ref={businessesTriggerRef}
                type="button"
                onClick={toggleMega}
                onFocus={() => setHovered('businesses')}
                onBlur={() => setHovered(null)}
                aria-haspopup="true"
                aria-expanded={megaOpen}
                aria-controls="businesses-mega-menu"
                className={cn(
                  'relative inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-ink/65 transition-colors hover:text-ink',
                  (activeKey === 'businesses' || megaOpen) && 'font-semibold text-ink',
                )}
              >
                {(highlighted === 'businesses' || megaOpen) && (
                  <motion.span
                    layoutId="nav-indicator"
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-accent/[0.07]"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative z-10">Our Businesses</span>
                <motion.span
                  animate={{ rotate: megaOpen ? 180 : 0 }}
                  className="relative z-10"
                  aria-hidden
                >
                  <ChevronDown className="size-4" />
                </motion.span>
              </button>
            </div>

            <Link
              to="/contact"
              onMouseEnter={() => setHovered('contact')}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered('contact')}
              onBlur={() => setHovered(null)}
              aria-current={isPathActive(location.pathname, '/contact') ? 'page' : undefined}
              className={cn(
                'relative rounded-full px-3 py-2 text-sm font-medium text-ink/65 transition-colors hover:text-ink',
                isPathActive(location.pathname, '/contact') && 'font-semibold text-ink',
              )}
            >
              {highlighted === 'contact' && (
                <motion.span
                  layoutId="nav-indicator"
                  aria-hidden
                  className="absolute inset-0 rounded-full bg-accent/[0.07]"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative z-10">Contact</span>
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <ButtonLink to="/contact" size="sm" className="hidden lg:inline-flex">
              Contact Us
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              aria-controls="group-mobile-menu"
              className="grid size-11 place-items-center rounded-full border border-ink/10 bg-white text-ink lg:hidden"
            >
              <Menu className="size-5" aria-hidden />
            </button>
          </div>
        </div>

        <AnimatePresence>{megaOpen && <MegaPanel onNavigate={closeMega} />}</AnimatePresence>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-menu"
            id="group-mobile-menu"
            ref={mobileRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: easeOut }}
            className="fixed inset-0 z-[80] overflow-y-auto bg-mist lg:hidden"
          >
            <div className="container-x flex h-16 items-center justify-between">
              <Logo />
              <button
                type="button"
                onClick={closeMobile}
                aria-label="Close menu"
                className="grid size-11 place-items-center rounded-full border border-ink/10 bg-white text-ink"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="container-x mt-6 pb-12">
              <ul>
                {[...groupLinks, { key: 'contact', label: 'Contact', to: '/contact' }].map(
                  (link, index) => (
                    <li key={link.key}>
                      <Link
                        to={link.to}
                        onClick={closeMobile}
                        className="flex items-baseline justify-between border-b border-ink/[0.07] py-4"
                      >
                        <span className="font-display text-3xl font-semibold tracking-tight text-ink">
                          {link.label}
                        </span>
                        <span className="text-[11px] font-semibold text-ink/30">
                          0{index + 1}
                        </span>
                      </Link>
                    </li>
                  ),
                )}
                <li>
                  <button
                    type="button"
                    onClick={() => setAccordionOpen((value) => !value)}
                    aria-expanded={accordionOpen}
                    aria-controls="mobile-businesses"
                    className="flex w-full items-center justify-between border-b border-ink/[0.07] py-4 text-left"
                  >
                    <span className="font-display text-3xl font-semibold tracking-tight text-ink">
                      Our Businesses
                    </span>
                    <motion.span animate={{ rotate: accordionOpen ? 180 : 0 }} aria-hidden>
                      <ChevronDown className="size-6 text-ink/40" />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {accordionOpen && (
                      <motion.div
                        id="mobile-businesses"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: easeOut }}
                        className="overflow-hidden"
                      >
                        <div className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-2">
                          {businesses.map((business) => (
                            <Link
                              key={business.slug}
                              to={businessHref(business)}
                              onClick={closeMobile}
                              className="flex items-center gap-3 rounded-2xl border border-ink/5 bg-white p-3"
                            >
                              <span
                                className="grid size-9 shrink-0 place-items-center rounded-lg text-white"
                                style={{ backgroundColor: business.accent.primary }}
                              >
                                <BusinessIconMark name={business.icon} className="size-4" />
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold text-ink">
                                  {business.shortName}
                                </span>
                                <span className="block text-xs text-ink/50">
                                  {business.status === 'live'
                                    ? business.city ?? business.category
                                    : 'Coming Soon'}
                                </span>
                              </span>
                            </Link>
                          ))}
                        </div>
                        <Link
                          to="/businesses"
                          onClick={closeMobile}
                          className="inline-flex items-center gap-2 pb-4 text-sm font-semibold text-accent"
                        >
                          View all businesses
                          <ArrowRight className="size-4" aria-hidden />
                        </Link>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              </ul>

              <div className="mt-6 space-y-3">
                <ButtonLink to="/contact" size="lg" className="w-full" onClick={closeMobile}>
                  Contact Us
                  <ArrowRight className="size-4" aria-hidden />
                </ButtonLink>
                <div className="rounded-2xl border border-ink/5 bg-white p-4 text-sm shadow-soft">
                  <a
                    href={group.contact.phoneHref}
                    className="font-semibold text-ink hover:text-accent"
                  >
                    {group.contact.phoneDisplay}
                  </a>
                  <p className="mt-1 text-ink/55">{group.contact.hoursShort}</p>
                </div>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

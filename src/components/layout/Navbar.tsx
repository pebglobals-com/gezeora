import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { ArrowRight, Menu, ShoppingBag, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'
import { ButtonLink } from '@/components/ui/Button'
import { navLinks, site } from '@/data/site'
import { easeOut } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { useCartCount } from '@/store/cart'

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [hovered, setHovered] = useState<number | null>(null)
  const [open, setOpen] = useState(false)
  const count = useCartCount()
  const { scrollY } = useScroll()
  const location = useLocation()
  const closeRef = useRef<HTMLButtonElement>(null)

  useMotionValueEvent(scrollY, 'change', (value) => {
    setScrolled(value > 10)
  })

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previous
    }
  }, [open])

  useEffect(() => {
    setOpen(false)
  }, [location.pathname, location.hash])

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-40 transition-all duration-300',
          scrolled
            ? 'border-b border-ink/5 bg-white/80 shadow-soft backdrop-blur-xl'
            : 'bg-mist/60 backdrop-blur-md',
        )}
      >
        <div className="container-x flex h-16 items-center justify-between gap-4 sm:h-20">
          <Logo priority />

          <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link, index) => {
              const isActive = location.pathname === link.to
              return (
                <Link
                  key={link.label}
                  to={link.to}
                  onMouseEnter={() => setHovered(index)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(index)}
                  onBlur={() => setHovered(null)}
                  className={cn(
                    'relative rounded-full px-3.5 py-2 text-sm font-medium text-ink/65 transition-colors hover:text-ink',
                    isActive && 'font-semibold text-ink',
                  )}
                >
                  {hovered === index && (
                    <motion.span
                      layoutId="nav-pill"
                      aria-hidden
                      className="absolute inset-0 rounded-full bg-royal-600/[0.06]"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/cart"
              aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}
              className="relative grid size-11 place-items-center rounded-full border border-ink/10 bg-white text-ink/70 transition-colors hover:border-royal-600/30 hover:text-royal-700"
            >
              <ShoppingBag className="size-5" aria-hidden />
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={{ scale: 0.4 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                  className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-flame px-1.5 py-0.5 text-[10px] font-bold leading-none text-white"
                >
                  {count}
                </motion.span>
              )}
            </Link>

            <ButtonLink to="/shop" size="sm" className="hidden sm:inline-flex">
              Order Now
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>

            <button
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="grid size-11 place-items-center rounded-full border border-ink/10 bg-white text-ink lg:hidden"
            >
              <Menu className="size-5" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-menu"
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[70] overflow-y-auto bg-mist lg:hidden"
          >
            <div className="container-x flex h-16 items-center justify-between">
              <Logo />
              <button
                ref={closeRef}
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="grid size-11 place-items-center rounded-full border border-ink/10 bg-white text-ink"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="container-x mt-6 pb-10">
              <motion.ul
                initial="hidden"
                animate="show"
                variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
              >
                {navLinks.map((link, index) => (
                  <motion.li
                    key={link.label}
                    variants={{
                      hidden: { opacity: 0, y: 16 },
                      show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: easeOut } },
                    }}
                  >
                    <Link
                      to={link.to}
                      onClick={() => setOpen(false)}
                      className="flex items-baseline justify-between border-b border-ink/5 py-4"
                    >
                      <span className="font-display text-3xl font-semibold tracking-tight text-ink">
                        {link.label}
                      </span>
                      <span className="text-[11px] font-semibold text-ink/30">
                        0{index + 1}
                      </span>
                    </Link>
                  </motion.li>
                ))}
              </motion.ul>

              <div className="mt-8 space-y-4">
                <ButtonLink
                  to="/shop"
                  size="lg"
                  className="w-full"
                  onClick={() => setOpen(false)}
                >
                  Order Now
                  <ArrowRight className="size-4" aria-hidden />
                </ButtonLink>
                <div className="rounded-2xl border border-ink/5 bg-white p-4 text-sm shadow-soft">
                  <a
                    href={site.contact.phoneHref}
                    className="font-semibold text-ink hover:text-royal-700"
                  >
                    {site.contact.phoneDisplay}
                  </a>
                  <p className="mt-1 text-ink/55">{site.contact.hoursShort}</p>
                  <p className="mt-1 leading-relaxed text-ink/55">{site.contact.address.oneLine}</p>
                </div>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'
import { easeOut } from '@/lib/motion'
import { cn } from '@/lib/utils'

const links = [
  { label: 'Home', to: '/' },
  { label: 'Our Businesses', to: '/#businesses' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

function isActive(pathname: string, to: string): boolean {
  if (to === '/') return pathname === '/'
  if (to === '/#businesses') return pathname === '/businesses'
  return pathname === to || pathname.startsWith(`${to}/`)
}

export function GroupHeader() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  return (
    <header className="sticky top-0 z-50 border-b border-ink/5 bg-ivory/90 backdrop-blur-md">
      <div className="container-x flex h-16 items-center justify-between gap-3 sm:h-20">
        <Logo priority />

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              aria-current={isActive(pathname, link.to) ? 'page' : undefined}
              className={cn(
                'rounded-full px-4 py-2 text-sm font-medium text-ink/65 transition-colors hover:text-ink',
                isActive(pathname, link.to) && 'bg-wine/[0.07] font-semibold text-wine',
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((value) => !value)}
          aria-expanded={mobileOpen}
          aria-controls="group-mobile-nav"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          className="grid size-11 place-items-center rounded-full border border-ink/10 bg-white text-ink md:hidden"
        >
          {mobileOpen ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="group-mobile-nav"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: easeOut }}
            className="overflow-hidden border-t border-ink/5 bg-ivory md:hidden"
          >
            <ul className="container-x py-3">
              {links.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    aria-current={isActive(pathname, link.to) ? 'page' : undefined}
                    className={cn(
                      'block rounded-2xl px-4 py-3 font-display text-lg font-semibold text-ink/75 transition-colors hover:bg-white hover:text-wine',
                      isActive(pathname, link.to) && 'text-wine',
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

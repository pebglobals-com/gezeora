import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { buttonStyles } from '@/components/ui/Button'
import { businessHref, businesses } from '@/data/businesses'
import { easeOut } from '@/lib/motion'
import { cn } from '@/lib/utils'

const orderEntries = [
  { slug: 'big-dad-bakery-warri', label: 'Warri Bakery', path: '/shop' },
  { slug: 'rice-wholesale-warri', label: 'Warri Rice Depot', path: '/request-quote' },
].flatMap(({ slug, label, path }) => {
  const business = businesses.find((item) => item.slug === slug)
  return business ? [{ label, to: `${businessHref(business)}${path}` }] : []
})

export function OrderNowMenu() {
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([])
  const location = useLocation()
  const reduceMotion = useReducedMotion() ?? false

  const close = useCallback((returnFocus = false) => {
    setOpen(false)
    setActiveIndex(-1)
    if (returnFocus) buttonRef.current?.focus()
  }, [])

  useEffect(() => {
    close()
  }, [location.pathname, location.hash, close])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) close()
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open, close])

  const openAndFocus = (index: number) => {
    setOpen(true)
    setActiveIndex(index)
    window.requestAnimationFrame(() => itemRefs.current[index]?.focus())
  }

  const onButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      openAndFocus(0)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      openAndFocus(orderEntries.length - 1)
    } else if (event.key === 'Escape' && open) {
      event.preventDefault()
      close(true)
    }
  }

  const onPanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      close(true)
      return
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const direction = event.key === 'ArrowDown' ? 1 : -1
      const next = (activeIndex + direction + orderEntries.length) % orderEntries.length
      setActiveIndex(next)
      itemRefs.current[next]?.focus()
      return
    }
    if (event.key === 'Home') {
      event.preventDefault()
      setActiveIndex(0)
      itemRefs.current[0]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      const last = orderEntries.length - 1
      setActiveIndex(last)
      itemRefs.current[last]?.focus()
    }
  }

  return (
    <div ref={wrapperRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        id="order-now-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="order-now-menu"
        onClick={() => (open ? close(true) : setOpen(true))}
        onKeyDown={onButtonKeyDown}
        className={buttonStyles(
          'wine',
          'sm',
          'gap-1.5 focus-visible:ring-gold focus-visible:ring-offset-ivory',
        )}
      >
        Order Now
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
          aria-hidden
        >
          <ChevronDown className="size-4" />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="order-now-menu"
            role="menu"
            aria-labelledby="order-now-trigger"
            onKeyDown={onPanelKeyDown}
            initial={reduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: reduceMotion ? 0 : 0.2, ease: easeOut }}
            className="absolute right-0 top-full z-10 mt-2 w-60 overflow-hidden rounded-2xl border border-gold/30 bg-white p-1.5 shadow-[0_24px_60px_-24px_rgba(33,26,22,0.35)]"
          >
            {orderEntries.map((entry, index) => (
              <Link
                key={entry.to}
                to={entry.to}
                role="menuitem"
                ref={(node) => {
                  itemRefs.current[index] = node
                }}
                tabIndex={-1}
                onClick={() => close()}
                onMouseEnter={() => setActiveIndex(index)}
                className={cn(
                  'flex min-h-11 items-center justify-between gap-3 rounded-xl px-3 text-sm font-semibold text-charcoal transition-colors hover:bg-ivory focus:bg-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold',
                  activeIndex === index && 'bg-ivory',
                )}
              >
                {entry.label}
                <ArrowUpRight className="size-4 text-gold-dark" aria-hidden />
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function OrderNowMobile({ onNavigate }: { onNavigate: () => void }) {
  const [open, setOpen] = useState(false)
  const reduceMotion = useReducedMotion() ?? false

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-order-now"
        onClick={() => setOpen((value) => !value)}
        className={buttonStyles(
          'wine',
          'lg',
          'w-full justify-between focus-visible:ring-gold focus-visible:ring-offset-ivory',
        )}
      >
        Order Now
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
          aria-hidden
        >
          <ChevronDown className="size-5" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="mobile-order-now"
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.3, ease: easeOut }}
            className="overflow-hidden"
          >
            <div className="mt-2 grid gap-2 pb-1">
              {orderEntries.map((entry) => (
                <Link
                  key={entry.to}
                  to={entry.to}
                  onClick={onNavigate}
                  className="flex min-h-12 items-center justify-between gap-3 rounded-2xl border border-gold/30 bg-white px-5 text-sm font-semibold text-charcoal transition-colors hover:bg-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  {entry.label}
                  <ArrowRight className="size-4 text-gold-dark" aria-hidden />
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

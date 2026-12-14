import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { businessHref, liveBusinesses, type Business } from '@/data/businesses'
import { siteUrl } from '@/lib/site'
import { BusinessIconMark } from '@/components/ui/BusinessIcon'
import { easeOut } from '@/lib/motion'

export function BusinessSwitcher({ current }: { current: Business }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="business-switcher"
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink/10 bg-white px-3 text-xs font-semibold text-ink/70 transition-colors hover:border-accent/30 hover:text-ink"
      >
        <BusinessIconMark name={current.icon} className="size-4 text-accent" />
        <span className="hidden sm:inline">Switch business</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} aria-hidden>
          <ChevronDown className="size-4" />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="business-switcher"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: easeOut }}
            className="absolute right-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-2xl border border-ink/10 bg-white p-2 shadow-lifted"
          >
            {liveBusinesses.map((business) => (
              <a
                key={business.slug}
                href={businessHref(business)}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-mist ${
                  business.slug === current.slug ? 'bg-accent/5 text-accent' : 'text-ink/75'
                }`}
              >
                <span
                  className="grid size-8 shrink-0 place-items-center rounded-lg text-white"
                  style={{ backgroundColor: business.accent.primary }}
                >
                  <BusinessIconMark name={business.icon} className="size-4" />
                </span>
                <span>
                  <span className="block font-semibold leading-tight">{business.shortName}</span>
                  <span className="block text-xs text-ink/45">
                    {business.city ?? business.category}
                  </span>
                </span>
              </a>
            ))}
            <a
              href={siteUrl('group', '/#businesses')}
              onClick={() => setOpen(false)}
              className="mt-1 block rounded-xl px-3 py-2.5 text-sm font-semibold text-accent hover:bg-mist"
            >
              View all six businesses
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

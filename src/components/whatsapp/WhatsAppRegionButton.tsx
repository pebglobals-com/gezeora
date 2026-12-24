import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { regionsForBusiness, waHrefFor, type Business } from '@/data/businesses'
import { cn } from '@/lib/utils'

interface WhatsAppRegionButtonProps {
  business: Business
  /** WhatsApp message text (already fully composed, greeting included). */
  message?: string
  className?: string
  wrapperClassName?: string
  ariaLabel?: string
  placement?: 'below' | 'above'
  children: ReactNode
}

/**
 * General WhatsApp button that never assumes a single region: clicking
 * it opens a small chooser (one entry per live branch region) and the
 * chosen region's number opens with the same message. With fewer than
 * two regions it falls back to a direct link. Keyboard accessible:
 * Escape/outside click closes, focus is trapped while open and
 * restored to the trigger on close.
 */
export function WhatsAppRegionButton({
  business,
  message,
  className,
  wrapperClassName,
  ariaLabel,
  placement = 'below',
  children,
}: WhatsAppRegionButtonProps) {
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef<HTMLSpanElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  useFocusTrap(open, panelRef, () => setOpen(false))

  const regions = regionsForBusiness(business)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    return () => document.removeEventListener('pointerdown', onPointerDown, true)
  }, [open])

  if (regions.length < 2) {
    const only = regions[0]
    const href = only ? waHrefFor(only.branch.whatsapp, message) : null
    if (!href) return null
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel}
        className={className}
      >
        {children}
      </a>
    )
  }

  return (
    <span ref={wrapperRef} className={cn('relative inline-flex', wrapperClassName)}>
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((value) => !value)}
        className={className}
      >
        {children}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, y: placement === 'above' ? 6 : -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: placement === 'above' ? 6 : -6 }}
            transition={{ duration: 0.2 }}
            className={cn(
              'absolute z-50 min-w-52 rounded-2xl border border-charcoal/10 bg-white p-2 shadow-lifted',
              placement === 'above' ? 'bottom-full right-0 mb-2' : 'left-0 top-full mt-2',
            )}
          >
            <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-[0.16em] text-charcoal/50">
              Choose region
            </p>
            {regions.map(({ branch, slug }) => {
              const href = waHrefFor(branch.whatsapp, message)
              if (!href) return null
              return (
                <a
                  key={slug}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-charcoal transition-colors hover:bg-ivory hover:text-wine focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  {branch.city}
                  <ArrowUpRight className="size-4 shrink-0" aria-hidden />
                </a>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  )
}

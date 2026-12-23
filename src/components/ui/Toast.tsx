import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useUIStore } from '@/store/ui'
import { getSite } from '@/lib/site'
import { cn } from '@/lib/utils'

export function ToastViewport() {
  const toast = useUIStore((state) => state.toast)
  const site = getSite()
  const isBakery = site === 'bakery' || site === 'rice'
  const dismiss = useUIStore((state) => state.dismissToast)

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(dismiss, 4200)
    return () => window.clearTimeout(timer)
  }, [toast, dismiss])

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.98 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-4 bottom-24 z-[90] mx-auto flex max-w-sm items-center gap-3 rounded-2xl border border-white/60 bg-white/90 p-4 shadow-lifted backdrop-blur-xl sm:bottom-8"
        >
          <span
            className={cn(
              'grid size-10 shrink-0 place-items-center rounded-full',
              isBakery ? 'bg-wine/[0.07] text-wine' : 'bg-royal-600/10 text-royal-700',
            )}
          >
            <Check className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">{toast.title}</p>
            {toast.description && (
              <p className="truncate text-xs text-ink/55">{toast.description}</p>
            )}
          </div>
          <Link
            to="/cart"
            onClick={dismiss}
            className={cn(
              'shrink-0 text-xs font-semibold hover:underline',
              isBakery ? 'text-wine' : 'text-royal-700',
            )}
          >
            View cart
          </Link>
          <button
            onClick={dismiss}
            aria-label="Dismiss notification"
            className="grid size-8 shrink-0 place-items-center rounded-full text-ink/40 transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <X className="size-4" aria-hidden />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

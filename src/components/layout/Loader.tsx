import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { SmartImage } from '@/components/ui/SmartImage'
import { getSite } from '@/lib/site'
import { cn } from '@/lib/utils'

const STORAGE_KEY = 'gezeora:loaded'

export function Loader() {
  const site = getSite()
  const isBakery = site === 'bakery' || site === 'rice'
  const [done, setDone] = useState(() => sessionStorage.getItem(STORAGE_KEY) === '1')

  useEffect(() => {
    if (done) return
    const timer = window.setTimeout(() => {
      sessionStorage.setItem(STORAGE_KEY, '1')
      setDone(true)
    }, 1100)
    return () => window.clearTimeout(timer)
  }, [done])

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="loader"
          role="status"
          aria-label="Loading Gezeora"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeInOut' }}
          className={cn(
            'fixed inset-0 z-[200] grid place-items-center',
            isBakery ? 'bg-ivory' : 'bg-mist',
          )}
        >
          <div className="flex flex-col items-center">
            <div className="rounded-2xl border border-ink/5 bg-white px-6 py-4 shadow-soft">
              <SmartImage
                imageKey="logo/gezeora-logo-primary"
                alt="Gezeora"
                priority
                sizes="220px"
                className="h-10 w-auto"
              />
            </div>
            <div
              className={cn(
                'mt-6 h-1 w-44 overflow-hidden rounded-full',
                isBakery ? 'bg-wine/[0.12]' : 'bg-royal-600/10',
              )}
            >
              <motion.div
                className={cn(
                  'h-full w-full origin-left',
                  isBakery
                    ? 'bg-gradient-to-r from-wine to-gold'
                    : 'bg-gradient-to-r from-royal-600 via-royal-500 to-aqua',
                )}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-ink/40">
              {site === 'bakery'
                ? 'Baked fresh every day'
                : site === 'rice'
                  ? 'Rice wholesale across Nigeria'
                  : 'Baked fresh in Warri'}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

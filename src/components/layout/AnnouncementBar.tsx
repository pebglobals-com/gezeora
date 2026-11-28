import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Clock3, X } from 'lucide-react'
import { group } from '@/data/group'

const STORAGE_KEY = 'gezeora:announcement-dismissed'

export function AnnouncementBar() {
  const [visible, setVisible] = useState(() => localStorage.getItem(STORAGE_KEY) !== '1')

  const dismiss = () => {
    setVisible(false)
    localStorage.setItem(STORAGE_KEY, '1')
  }

  return (
    <AnimatePresence initial={false}>
      {visible && (
        <motion.div
          initial={{ height: 'auto' }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-50 overflow-hidden bg-ink text-white"
        >
          <div className="container-x relative flex min-h-[40px] flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 pr-12 text-center text-[13px] text-white/85">
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="size-3.5 text-aqua" aria-hidden />
              {group.contact.hoursShort}
            </span>
            <span aria-hidden className="hidden text-white/25 sm:inline">
              ·
            </span>
            <span>
              Six businesses across Warri and Port Harcourt · Call{' '}
              <a
                href={group.contact.phoneHref}
                className="font-semibold text-white underline decoration-aqua/60 underline-offset-2 transition-colors hover:decoration-aqua"
              >
                {group.contact.phoneDisplay}
              </a>
            </span>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Dismiss announcement"
              className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

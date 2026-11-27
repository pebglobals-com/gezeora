import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { GalleryImage } from '@/data/gallery'
import { SmartImage } from '@/components/ui/SmartImage'

interface LightboxProps {
  items: GalleryImage[]
  index: number
  onClose: () => void
  onIndexChange: (index: number) => void
}

export function Lightbox({ items, index, onClose, onIndexChange }: LightboxProps) {
  const item = items[index]
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') onIndexChange((index + 1) % items.length)
      if (event.key === 'ArrowLeft') onIndexChange((index - 1 + items.length) % items.length)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [index, items.length, onClose, onIndexChange])

  if (!item) return null

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[120] flex flex-col bg-ink/95 backdrop-blur-sm"
    >
      <div className="flex items-center justify-between px-4 py-3 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
          {index + 1} / {items.length}
        </p>
        <button
          ref={closeRef}
          onClick={onClose}
          aria-label="Close image viewer"
          className="grid size-11 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-white/40 hover:text-white"
        >
          <X className="size-5" aria-hidden />
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center px-3 pb-2 sm:px-16">
        <button
          onClick={() => onIndexChange((index - 1 + items.length) % items.length)}
          aria-label="Previous image"
          className="absolute left-3 z-10 grid size-11 place-items-center rounded-full border border-white/15 bg-ink/40 text-white/80 backdrop-blur transition-colors hover:border-white/40 hover:text-white sm:left-6"
        >
          <ChevronLeft className="size-5" aria-hidden />
        </button>

        <motion.div
          key={index}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.12}
          onDragEnd={(_, info) => {
            if (info.offset.x < -70) onIndexChange((index + 1) % items.length)
            else if (info.offset.x > 70) onIndexChange((index - 1 + items.length) % items.length)
          }}
          initial={{ opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="max-h-full"
        >
          <SmartImage
            imageKey={item.image}
            alt={item.alt}
            priority
            sizes="(min-width: 1024px) 80vw, 100vw"
            className="max-h-[74svh] w-auto max-w-full rounded-2xl object-contain"
          />
        </motion.div>

        <button
          onClick={() => onIndexChange((index + 1) % items.length)}
          aria-label="Next image"
          className="absolute right-3 z-10 grid size-11 place-items-center rounded-full border border-white/15 bg-ink/40 text-white/80 backdrop-blur transition-colors hover:border-white/40 hover:text-white sm:right-6"
        >
          <ChevronRight className="size-5" aria-hidden />
        </button>
      </div>

      <div className="px-4 pb-6 pt-2 text-center sm:px-6">
        <p className="text-sm font-medium text-white/80">{item.caption}</p>
      </div>
    </motion.div>
  )
}

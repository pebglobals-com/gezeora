import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { officePhotos } from '@/data/office'
import { easeOut } from '@/lib/motion'

const ROTATE_MS = 5000

export function OfficeGallery() {
  const reduceMotion = useReducedMotion() ?? false
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = officePhotos.length

  useEffect(() => {
    if (reduceMotion || paused || count < 2) return
    const timer = window.setInterval(() => {
      if (document.hidden) return
      setIndex((value) => (value + 1) % count)
    }, ROTATE_MS)
    return () => window.clearInterval(timer)
  }, [count, paused, reduceMotion])

  useEffect(() => {
    if (count < 2) return
    const next = officePhotos[(index + 1) % count]
    if (!next) return
    const image = new window.Image()
    image.src = next.src
  }, [count, index])

  if (count === 0) {
    return (
      <div className="relative h-[22rem] overflow-hidden rounded-[2rem] border border-white/70 bg-gradient-to-br from-accent via-accent/85 to-accent-2 shadow-lifted sm:h-[30rem] sm:rounded-[2.5rem] lg:h-[34rem]">
        <div
          aria-hidden
          className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)' }}
        />
        <div className="absolute inset-0 grid place-items-center px-6 text-center">
          <p className="max-w-xs text-sm font-medium text-white/80">
            Office photos will appear here once added to the office folder.
          </p>
        </div>
      </div>
    )
  }

  const photo = officePhotos[index % count]

  return (
    <div
      className="relative h-[22rem] overflow-hidden rounded-[2rem] border border-white/70 bg-royal-50 shadow-lifted sm:h-[30rem] sm:rounded-[2.5rem] lg:h-[34rem]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatePresence initial={false}>
        <motion.img
          key={photo.src}
          src={photo.src}
          srcSet={photo.srcSet}
          sizes="(min-width: 1024px) 46vw, 100vw"
          width={photo.width}
          height={photo.height}
          alt={photo.alt}
          initial={{ opacity: 0, scale: reduceMotion ? 1 : 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 1.1, ease: easeOut }}
          loading="eager"
          decoding="async"
          className="absolute inset-0 size-full object-cover"
        />
      </AnimatePresence>
    </div>
  )
}

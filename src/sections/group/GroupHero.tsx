import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { ButtonAnchor } from '@/components/ui/Button'
import { group } from '@/data/group'
import { officePhotos } from '@/data/office'
import { easeOut, fadeUp, stagger } from '@/lib/motion'

const ROTATE_MS = 6000

export function GroupHero() {
  const reduceMotion = useReducedMotion() ?? false
  const count = officePhotos.length
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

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

  const photo = officePhotos[index % count] ?? officePhotos[0]

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative bg-wine-900 text-ivory md:flex md:min-h-[88svh] md:items-end md:overflow-hidden"
    >
      {photo && (
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-wine-900 md:absolute md:inset-0 md:aspect-auto md:h-full">
          <AnimatePresence initial={false}>
            <motion.img
              key={photo.src}
              src={photo.src}
              srcSet={photo.srcSet}
              sizes="100vw"
              width={photo.width}
              height={photo.height}
              alt={photo.alt}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.9, ease: easeOut }}
              loading="eager"
              decoding="async"
              className="absolute inset-0 size-full object-contain md:object-cover"
            />
          </AnimatePresence>
        </div>
      )}

      <div
        aria-hidden
        className="absolute inset-0 hidden bg-gradient-to-t from-wine-900 via-wine-900/90 to-wine-900/20 md:block"
      />
      <div
        aria-hidden
        className="absolute inset-0 hidden bg-gradient-to-r from-wine-900/85 via-wine-900/35 to-transparent md:block"
      />

      <div className="relative w-full bg-wine-900 pb-12 pt-8 md:bg-transparent md:pb-20 md:pt-40">
        <div className="container-x">
          <motion.div variants={stagger} initial="hidden" animate="show" className="max-w-3xl">
            <motion.p variants={fadeUp} className="eyebrow-gold-light">
              {group.name}
            </motion.p>
            <motion.h1
              variants={fadeUp}
              className="mt-5 text-[clamp(2rem,8vw,5rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-ivory [text-shadow:0_2px_28px_rgba(20,4,10,0.85),0_1px_4px_rgba(20,4,10,0.9)]"
            >
              One group.
              <br />
              <span className="text-gold-light">Quality in everything.</span>
            </motion.h1>
            <motion.p
              variants={fadeUp}
              className="mt-6 max-w-xl text-base leading-relaxed text-ivory sm:text-lg"
            >
              {group.shortDescription}
            </motion.p>
            <motion.div variants={fadeUp} className="mt-9">
              <ButtonAnchor
                href="#businesses"
                variant="ivory"
                size="lg"
                className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-light"
              >
                Our Businesses
                <ArrowRight className="size-4" aria-hidden />
              </ButtonAnchor>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { ButtonAnchor } from '@/components/ui/Button'
import { group } from '@/data/group'
import { officePhotos } from '@/data/office'
import { fadeUp, stagger } from '@/lib/motion'
import { cn } from '@/lib/utils'

const ROTATE_MS = 6000

const SCRIM =
  'linear-gradient(to top, rgba(59, 10, 22, 0.9) 0%, rgba(59, 10, 22, 0.88) 25%, rgba(59, 10, 22, 0.85) 40%, rgba(59, 10, 22, 0.81) 47%, rgba(59, 10, 22, 0.66) 51%, rgba(59, 10, 22, 0.32) 55%, rgba(59, 10, 22, 0) 58%)'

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

  const show = (next: number) => {
    if (count === 0) return
    setIndex(((next % count) + count) % count)
  }

  const photo = officePhotos[index % count] ?? officePhotos[0]

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative bg-wine-900 text-ivory md:flex md:min-h-[max(88svh,720px)] md:items-end md:overflow-hidden"
    >
      {photo && (
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-wine-900 md:absolute md:inset-0 md:aspect-auto md:h-full">
          <img
            src={photo.src}
            srcSet={photo.srcSet}
            sizes="100vw"
            width={photo.width}
            height={photo.height}
            alt={photo.alt}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 size-full object-contain md:object-cover"
          />
        </div>
      )}

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden md:block"
        style={{ backgroundImage: SCRIM }}
      />

      {count > 1 && (
        <div className="absolute bottom-5 right-5 z-10 hidden items-center gap-0.5 rounded-full border border-white/15 bg-wine-900/80 p-1 md:flex">
          <button
            type="button"
            onClick={() => show(index - 1)}
            aria-label="Previous photo"
            className="grid size-8 place-items-center rounded-full text-ivory/80 transition-colors hover:bg-white/10 hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
          >
            <ChevronLeft className="size-4" aria-hidden />
          </button>

          <div role="group" aria-label="Choose photo" className="flex items-center">
            {officePhotos.map((item, itemIndex) => (
              <button
                key={item.src}
                type="button"
                onClick={() => show(itemIndex)}
                aria-label={`Show photo ${itemIndex + 1} of ${count}`}
                aria-current={itemIndex === index ? 'true' : undefined}
                className="grid h-8 w-4 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
              >
                <span
                  aria-hidden
                  className={cn(
                    'h-1.5 rounded-full transition-all duration-300',
                    itemIndex === index ? 'w-4 bg-gold-light' : 'w-1.5 bg-ivory/40 hover:bg-ivory/70',
                  )}
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => show(index + 1)}
            aria-label="Next photo"
            className="grid size-8 place-items-center rounded-full text-ivory/80 transition-colors hover:bg-white/10 hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
          >
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
      )}

      <div className="relative w-full md:pb-10">
        <div className="container-x">
          <div className="w-full rounded-[2rem] bg-wine-900 p-6 sm:p-8 md:max-w-[900px] md:rounded-none md:bg-transparent md:p-0">
            <motion.div variants={stagger} initial="hidden" animate="show">
              <motion.p variants={fadeUp} className="eyebrow-gold-light">
                {group.name}
              </motion.p>
              <motion.h1
                variants={fadeUp}
                className="mt-5 text-[clamp(2rem,7vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ivory [text-shadow:0_1px_2px_rgba(20,4,10,0.45),0_2px_12px_rgba(20,4,10,0.35)] md:mt-3 md:text-[clamp(2rem,5.5vw,3.5rem)]"
              >
                One group.
                <br />
                <span className="text-gold-light md:whitespace-nowrap">Quality in everything.</span>
              </motion.h1>
              <motion.p
                variants={fadeUp}
                className="mt-6 max-w-[640px] text-base leading-relaxed text-ivory [text-shadow:0_1px_2px_rgba(20,4,10,0.5),0_1px_8px_rgba(20,4,10,0.35)] sm:text-lg md:mt-3"
              >
                {group.shortDescription}
              </motion.p>
              <motion.div variants={fadeUp} className="mt-8 md:mt-5">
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
      </div>
    </section>
  )
}

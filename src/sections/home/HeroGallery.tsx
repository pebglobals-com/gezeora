import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { SmartImage, preloadImage } from '@/components/ui/SmartImage'
import { easeOut } from '@/lib/motion'
import { cn } from '@/lib/utils'

const slides = [
  {
    image: 'hero/big-dad-dboss-bread-display',
    alt: 'Stack of Big Dad, D-Boss, Gezeora and 12 Hours bread packs',
  },
  {
    image: 'hero/big-dad-bread-crate-display',
    alt: 'Red crate filled with Big Dad bread packs',
  },
  {
    image: 'hero/big-dad-bread-loaf-lineup',
    alt: 'Big Dad bread loaves lined up by size',
  },
  {
    image: 'hero/colorful-bakery-crates-display',
    alt: 'Colorful bakery crates filled with bread',
  },
]

const AUTOPLAY_MS = 5600

export function HeroGallery() {
  const [index, setIndex] = useState(0)
  const [userPaused, setUserPaused] = useState(false)
  const reduceMotion = useReducedMotion() ?? false
  const playing = !userPaused && !reduceMotion
  const current = slides[index]

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      if (document.hidden) return
      setIndex((value) => (value + 1) % slides.length)
    }, AUTOPLAY_MS)
    return () => window.clearInterval(timer)
  }, [playing, index])

  useEffect(() => {
    preloadImage(slides[(index + 1) % slides.length].image)
  }, [index])

  const show = (next: number) => {
    setIndex((next + slides.length) % slides.length)
  }

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Big Dad Bakery bread range"
      className="relative aspect-[4/3] w-full overflow-hidden bg-royal-50"
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={current.image}
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${slides.length}`}
          initial={{ opacity: 0, scale: reduceMotion ? 1 : 1.035 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.85, ease: easeOut }}
          className="absolute inset-0"
        >
          <SmartImage
            imageKey={current.image}
            alt={current.alt}
            priority={index === 0}
            sizes="(min-width: 1024px) 46vw, 100vw"
            className="h-full w-full select-none object-cover"
          />
        </motion.div>
      </AnimatePresence>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent"
      />

      <div className="absolute bottom-3 right-3 z-10 flex items-center gap-0.5 rounded-full border border-white/60 bg-white/90 p-1 shadow-soft backdrop-blur-md">
        <button
          type="button"
          onClick={() => show(index - 1)}
          aria-label="Previous image"
          className="grid size-8 place-items-center rounded-full text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aqua focus-visible:ring-offset-1"
        >
          <ChevronLeft className="size-4" aria-hidden />
        </button>

        <div role="group" aria-label="Choose image" className="flex items-center">
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.image}
              type="button"
              onClick={() => show(slideIndex)}
              aria-label={`Show image ${slideIndex + 1} of ${slides.length}: ${slide.alt}`}
              aria-current={slideIndex === index ? 'true' : undefined}
              className="grid h-8 w-4 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aqua focus-visible:ring-offset-1"
            >
              <span
                aria-hidden
                className={cn(
                  'h-1.5 rounded-full transition-all duration-300',
                  slideIndex === index
                    ? 'w-4 bg-royal-600'
                    : 'w-1.5 bg-ink/25 hover:bg-ink/45',
                )}
              />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => show(index + 1)}
          aria-label="Next image"
          className="grid size-8 place-items-center rounded-full text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aqua focus-visible:ring-offset-1"
        >
          <ChevronRight className="size-4" aria-hidden />
        </button>

        {!reduceMotion && (
          <>
            <span aria-hidden className="mx-0.5 h-4 w-px bg-ink/10" />
            <button
              type="button"
              onClick={() => setUserPaused((value) => !value)}
              aria-label={userPaused ? 'Play slideshow' : 'Pause slideshow'}
              className="grid size-8 place-items-center rounded-full text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aqua focus-visible:ring-offset-1"
            >
              {userPaused ? (
                <Play className="size-3.5" aria-hidden />
              ) : (
                <Pause className="size-3.5" aria-hidden />
              )}
            </button>
          </>
        )}
      </div>
    </div>
  )
}

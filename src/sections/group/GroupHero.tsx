import { type CSSProperties, useCallback, useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { ButtonAnchor } from '@/components/ui/Button'
import { group } from '@/data/group'
import { officePhotos } from '@/data/office'
import { fadeUp, stagger } from '@/lib/motion'
import { cn } from '@/lib/utils'

const SLIDE_INTERVAL_MS = 4500
const FADE_DURATION_MS = SLIDE_INTERVAL_MS < 2500 ? SLIDE_INTERVAL_MS * 0.4 : 1200

interface GalleryLayer {
  id: number
  index: number
}

interface GallerySlides {
  target: number
  settledId: number
  settledIndex: number
  incoming: GalleryLayer | null
  nextId: number
}

export function GroupHero() {
  const reduceMotion = useReducedMotion() ?? false
  const count = officePhotos.length
  const [slides, setSlides] = useState<GallerySlides>({
    target: 0,
    settledId: 0,
    settledIndex: 0,
    incoming: null,
    nextId: 1,
  })
  const [photoHovered, setPhotoHovered] = useState(false)
  const [controlFocused, setControlFocused] = useState(false)
  const [pageVisible, setPageVisible] = useState(() => document.visibilityState === 'visible')
  const [timerResetKey, setTimerResetKey] = useState(0)

  const moveTo = useCallback(
    (resolveTarget: (current: number) => number) => {
      if (count === 0) return
      setSlides((previous) => {
        const target = ((resolveTarget(previous.target) % count) + count) % count
        if (target === previous.target) return previous

        if (reduceMotion) {
          return {
            target,
            settledId: previous.nextId,
            settledIndex: target,
            incoming: null,
            nextId: previous.nextId + 1,
          }
        }

        return {
          ...previous,
          target,
          incoming: { id: previous.nextId, index: target },
          nextId: previous.nextId + 1,
        }
      })
    },
    [count, reduceMotion],
  )

  const finishFade = useCallback((layerId: number) => {
    setSlides((previous) => {
      if (!previous.incoming || previous.incoming.id !== layerId) return previous
      return {
        target: previous.target,
        settledId: previous.incoming.id,
        settledIndex: previous.incoming.index,
        incoming: null,
        nextId: previous.nextId,
      }
    })
  }, [])

  useEffect(() => {
    const handleVisibilityChange = () => {
      setPageVisible(document.visibilityState === 'visible')
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [])

  useEffect(() => {
    if (!reduceMotion) return
    setSlides((previous) => {
      if (!previous.incoming) return previous
      return {
        target: previous.target,
        settledId: previous.nextId,
        settledIndex: previous.target,
        incoming: null,
        nextId: previous.nextId + 1,
      }
    })
  }, [reduceMotion])

  useEffect(() => {
    if (reduceMotion || !pageVisible || photoHovered || controlFocused || count < 2) return
    const timer = window.setInterval(() => {
      moveTo((value) => (value + 1) % count)
    }, SLIDE_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [count, controlFocused, moveTo, pageVisible, photoHovered, reduceMotion, timerResetKey])

  useEffect(() => {
    if (count < 2) return
    const next = officePhotos[(slides.target + 1) % count]
    if (!next) return
    const image = new window.Image()
    image.src = next.src
  }, [count, slides.target])

  const show = (next: number) => {
    if (count === 0) return
    moveTo(() => next)
    setTimerResetKey((value) => value + 1)
  }

  const step = (delta: number) => {
    if (count === 0) return
    moveTo((current) => current + delta)
    setTimerResetKey((value) => value + 1)
  }

  const incoming = slides.incoming
  const settledPhoto = officePhotos[slides.settledIndex % count] ?? officePhotos[0]
  const incomingPhoto = incoming ? officePhotos[incoming.index % count] ?? null : null
  const imageClassName =
    'absolute inset-0 size-full object-contain md:object-cover md:[object-position:var(--photo-focal,50%_50%)]'

  return (
    <section className="bg-wine-900 text-ivory">
      {settledPhoto && (
        <div
          className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-wine-900 md:aspect-[21/9] md:max-h-[54svh] md:min-h-[340px]"
          onMouseEnter={() => setPhotoHovered(true)}
          onMouseLeave={() => setPhotoHovered(false)}
        >
          <motion.img
            key={`hero-photo-${slides.settledId}`}
            src={settledPhoto.src}
            srcSet={settledPhoto.srcSet}
            sizes="100vw"
            width={settledPhoto.width}
            height={settledPhoto.height}
            alt={settledPhoto.alt}
            loading="eager"
            fetchPriority={slides.settledId === 0 && !incomingPhoto ? 'high' : undefined}
            decoding="async"
            aria-hidden={incomingPhoto ? 'true' : undefined}
            initial={false}
            animate={{ opacity: 1 }}
            transition={{ duration: 0 }}
            style={
              settledPhoto.focalPoint
                ? ({ '--photo-focal': settledPhoto.focalPoint } as CSSProperties)
                : undefined
            }
            className={imageClassName}
          />

          {incoming && incomingPhoto && (
            <motion.img
              key={`hero-photo-${incoming.id}`}
              src={incomingPhoto.src}
              srcSet={incomingPhoto.srcSet}
              sizes="100vw"
              width={incomingPhoto.width}
              height={incomingPhoto.height}
              alt={incomingPhoto.alt}
              loading="eager"
              decoding="async"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: FADE_DURATION_MS / 1000, ease: 'easeInOut' }}
              onAnimationComplete={() => finishFade(incoming.id)}
              style={
                incomingPhoto.focalPoint
                  ? ({ '--photo-focal': incomingPhoto.focalPoint } as CSSProperties)
                  : undefined
              }
              className={imageClassName}
            />
          )}

          {count > 1 && (
            <div
              className="absolute bottom-5 right-5 z-10 hidden items-center gap-1.5 md:flex"
              onFocus={(event) => {
                if (event.target instanceof Element && event.target.matches(':focus-visible')) {
                  setControlFocused(true)
                }
              }}
              onBlur={(event) => {
                const nextTarget = event.relatedTarget
                if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
                  setControlFocused(false)
                }
              }}
            >
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous photo"
                className="grid size-9 place-items-center rounded-full border border-white/20 bg-wine-900 text-ivory shadow-[0_8px_20px_-8px_rgba(20,4,10,0.6)] transition-colors hover:bg-wine-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
              >
                <ChevronLeft className="size-4" aria-hidden />
              </button>

              <div role="group" aria-label="Choose photo" className="flex items-center gap-1.5">
                {officePhotos.map((item, itemIndex) => (
                  <button
                    key={item.src}
                    type="button"
                    onClick={() => show(itemIndex)}
                    aria-label={`Show photo ${itemIndex + 1} of ${count}`}
                    aria-current={itemIndex === slides.target ? 'true' : undefined}
                    className="grid size-9 place-items-center rounded-full border border-white/20 bg-wine-900 shadow-[0_8px_20px_-8px_rgba(20,4,10,0.6)] transition-colors hover:bg-wine-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'h-1.5 rounded-full transition-all duration-300',
                        itemIndex === slides.target ? 'w-4 bg-gold-light' : 'w-1.5 bg-ivory/50',
                      )}
                    />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next photo"
                className="grid size-9 place-items-center rounded-full border border-white/20 bg-wine-900 text-ivory shadow-[0_8px_20px_-8px_rgba(20,4,10,0.6)] transition-colors hover:bg-wine-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
              >
                <ChevronRight className="size-4" aria-hidden />
              </button>
            </div>
          )}
        </div>
      )}

      <div className="w-full md:shrink-0 md:py-7">
        <div className="container-x">
          <div className="w-full rounded-[2rem] bg-wine-900 p-6 sm:p-8 md:rounded-none md:bg-transparent md:p-0">
            <motion.div
              variants={stagger}
              initial="hidden"
              animate="show"
              className="md:grid md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-10 lg:gap-14"
            >
              <div>
                <motion.p variants={fadeUp} className="eyebrow-gold-light">
                  {group.name}
                </motion.p>
                <motion.h1
                  variants={fadeUp}
                  className="mt-5 text-[clamp(2rem,7vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ivory [text-shadow:0_1px_2px_rgba(20,4,10,0.45),0_2px_12px_rgba(20,4,10,0.35)] md:mt-3 md:text-[clamp(1.75rem,3.4vw,3rem)] md:[text-shadow:none]"
                >
                  One group.
                  <br />
                  <span className="text-gold-light md:whitespace-nowrap">Quality in everything.</span>
                </motion.h1>
                <motion.p
                  variants={fadeUp}
                  className="mt-6 max-w-[640px] text-base leading-relaxed text-ivory [text-shadow:0_1px_2px_rgba(20,4,10,0.5),0_1px_8px_rgba(20,4,10,0.35)] sm:text-lg md:mt-3 md:[text-shadow:none]"
                >
                  {group.shortDescription}
                </motion.p>
              </div>

              <motion.div variants={fadeUp} className="mt-8 md:mt-0">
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

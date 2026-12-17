import { type CSSProperties, useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { ButtonAnchor } from '@/components/ui/Button'
import { group } from '@/data/group'
import { officePhotos } from '@/data/office'
import { fadeUp, stagger } from '@/lib/motion'
import { cn } from '@/lib/utils'

const SLIDE_INTERVAL_MS = 4500

export function GroupHero() {
  const reduceMotion = useReducedMotion() ?? false
  const count = officePhotos.length
  const [index, setIndex] = useState(0)
  const [photoHovered, setPhotoHovered] = useState(false)
  const [controlFocused, setControlFocused] = useState(false)
  const [pageVisible, setPageVisible] = useState(() => document.visibilityState === 'visible')
  const [timerResetKey, setTimerResetKey] = useState(0)

  useEffect(() => {
    const handleVisibilityChange = () => {
      setPageVisible(document.visibilityState === 'visible')
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [])

  useEffect(() => {
    if (reduceMotion || !pageVisible || photoHovered || controlFocused || count < 2) return
    const timer = window.setInterval(() => {
      setIndex((value) => (value + 1) % count)
    }, SLIDE_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [count, controlFocused, pageVisible, photoHovered, reduceMotion, timerResetKey])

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
    setTimerResetKey((value) => value + 1)
  }

  const photo = officePhotos[index % count] ?? officePhotos[0]

  return (
    <section className="bg-wine-900 text-ivory">
      {photo && (
        <div
          className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-wine-900 md:aspect-[21/9] md:max-h-[54svh] md:min-h-[340px]"
          onMouseEnter={() => setPhotoHovered(true)}
          onMouseLeave={() => setPhotoHovered(false)}
        >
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
            style={photo.focalPoint ? ({ '--photo-focal': photo.focalPoint } as CSSProperties) : undefined}
            className="absolute inset-0 size-full object-contain md:object-cover md:[object-position:var(--photo-focal,50%_50%)]"
          />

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
                onClick={() => show(index - 1)}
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
                    aria-current={itemIndex === index ? 'true' : undefined}
                    className="grid size-9 place-items-center rounded-full border border-white/20 bg-wine-900 shadow-[0_8px_20px_-8px_rgba(20,4,10,0.6)] transition-colors hover:bg-wine-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'h-1.5 rounded-full transition-all duration-300',
                        itemIndex === index ? 'w-4 bg-gold-light' : 'w-1.5 bg-ivory/50',
                      )}
                    />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => show(index + 1)}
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

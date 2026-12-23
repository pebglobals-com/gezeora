import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { SmartImage, preloadImage } from '@/components/ui/SmartImage'
import imageData from '@/data/image-data.json'
import type { GalleryImage } from '@/data/gallery'
import { cn } from '@/lib/utils'

const AUTOPLAY_MS = 3500
const IMAGE_READY_TIMEOUT_MS = 3000
const DRAG_THRESHOLD_PX = 60

const catalogue = imageData as Record<
  string,
  { width: number; height: number; variants: { w: number; h: number; src: string }[] }
>

function largestSrc(imageKey: string): string | null {
  const record = catalogue[imageKey]
  return record?.variants[record.variants.length - 1]?.src ?? null
}

function isPortrait(imageKey: string): boolean {
  const record = catalogue[imageKey]
  return !!record && record.height > record.width
}

/** Shortest circular distance from the active index, in -(N/2)..(N/2). */
export function circularOffset(index: number, active: number, count: number): number {
  if (count <= 0) return 0
  const raw = (((index - active) % count) + count) % count
  return raw > count / 2 ? raw - count : raw
}

function waitForImageReady(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    const image = new window.Image()
    let settled = false
    let timeoutId: number | undefined
    const finish = (ready: boolean) => {
      if (settled) return
      settled = true
      if (timeoutId !== undefined) window.clearTimeout(timeoutId)
      image.onload = null
      image.onerror = null
      image.onabort = null
      resolve(ready)
    }
    const decodeLoaded = () => {
      if (typeof image.decode === 'function') {
        image.decode().then(
          () => finish(true),
          () => finish(false),
        )
        return
      }
      finish(true)
    }
    timeoutId = window.setTimeout(() => finish(false), IMAGE_READY_TIMEOUT_MS)
    image.onload = decodeLoaded
    image.onerror = () => finish(false)
    image.onabort = () => finish(false)
    image.src = src
    if (image.complete) {
      if (image.naturalWidth > 0) decodeLoaded()
      else finish(false)
    }
  })
}

const SCALE_BY_OFFSET = [1, 0.78, 0.6]
const OPACITY_BY_OFFSET = [1, 0.5, 0.25]

interface CircularGalleryProps {
  items: GalleryImage[]
  label: string
  onOpen: (index: number) => void
  onActiveChange?: (index: number) => void
}

export function CircularGallery({ items, label, onOpen, onActiveChange }: CircularGalleryProps) {
  const reduceMotion = useReducedMotion() ?? false
  const count = items.length
  const [active, setActive] = useState(0)
  const [containerWidth, setContainerWidth] = useState(0)
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window === 'undefined' ? 1024 : window.innerWidth,
  )
  const [hoverPaused, setHoverPaused] = useState(false)
  const [focusPaused, setFocusPaused] = useState(false)
  const [pageVisible, setPageVisible] = useState(() => document.visibilityState === 'visible')

  const containerRef = useRef<HTMLDivElement>(null)
  const activeRef = useRef(active)
  activeRef.current = active
  const readyCacheRef = useRef(new Map<string, Promise<boolean>>())
  const advanceTokenRef = useRef(0)
  const keyboardModalityRef = useRef(false)
  const lastDragEndRef = useRef(0)

  const isMobile = viewportWidth < 768
  const centreWidth = containerWidth * (isMobile ? 0.7 : 0.4)
  const centreHeight = centreWidth * 0.75
  const stepPx = containerWidth * (isMobile ? 0.36 : 0.28)
  const transition = { duration: reduceMotion ? 0 : 0.8, ease: 'easeInOut' as const }

  useLayoutEffect(() => {
    const node = containerRef.current
    if (!node) return
    const measure = () => {
      setContainerWidth(node.clientWidth)
      setViewportWidth(window.innerWidth)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab') keyboardModalityRef.current = true
    }
    const handlePointerDown = () => {
      keyboardModalityRef.current = false
    }
    window.addEventListener('keydown', handleKeyDown, true)
    window.addEventListener('pointerdown', handlePointerDown, true)
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true)
      window.removeEventListener('pointerdown', handlePointerDown, true)
    }
  }, [])

  useEffect(() => {
    const handleVisibility = () => {
      const visible = document.visibilityState === 'visible'
      setPageVisible(visible)
      if (!visible) setHoverPaused(false)
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [])

  const ensureReady = useCallback((index: number) => {
    const src = items[index] ? largestSrc(items[index].image) : null
    if (!src) return Promise.resolve(false)
    const cache = readyCacheRef.current
    const existing = cache.get(src)
    if (existing) return existing
    const promise = waitForImageReady(src)
    cache.set(src, promise)
    void promise.then((ready) => {
      if (!ready && cache.get(src) === promise) cache.delete(src)
    })
    return promise
  }, [items])

  /** Advance to target; if an image never becomes ready (3s), skip to the next. */
  const advanceTo = useCallback(
    async (target: number) => {
      if (count === 0) return
      const token = ++advanceTokenRef.current
      for (let attempt = 0; attempt < count; attempt++) {
        const index = (((target + attempt) % count) + count) % count
        const ready = await ensureReady(index)
        if (token !== advanceTokenRef.current) return
        if (ready) {
          setActive(index)
          return
        }
      }
    },
    [count, ensureReady],
  )

  const stepBy = useCallback(
    (delta: number) => {
      if (count === 0) return
      advanceTokenRef.current++
      void advanceTo(activeRef.current + delta)
    },
    [advanceTo, count],
  )

  // One autoplay timer at a time; resets whenever the active slide changes
  // (including clicks/drags/keyboard), so interaction restarts it from zero.
  useEffect(() => {
    if (reduceMotion || !pageVisible || hoverPaused || focusPaused || count < 2) return
    const timer = window.setTimeout(() => {
      void advanceTo(activeRef.current + 1)
    }, AUTOPLAY_MS)
    return () => window.clearTimeout(timer)
  }, [active, advanceTo, count, focusPaused, hoverPaused, pageVisible, reduceMotion])

  // Preload the next slide in the autoplay direction, and warm the one after the visible window.
  useEffect(() => {
    if (count < 2) return
    preloadImage(items[(active + 1) % count].image)
    void ensureReady((active + 3) % count)
  }, [active, count, ensureReady, items])

  useEffect(() => {
    onActiveChange?.(active)
  }, [active, onActiveChange])

  if (count === 0) return null

  return (
    <div>
      <div
        ref={containerRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={0}
        className="relative mx-auto w-full"
        style={{ height: centreHeight + 32 }}
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') setHoverPaused(true)
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') setHoverPaused(false)
        }}
        onFocus={(event) => {
          if (keyboardModalityRef.current && event.target instanceof Element) {
            setFocusPaused(true)
          }
        }}
        onBlur={(event) => {
          const next = event.relatedTarget
          if (!(next instanceof Node) || !event.currentTarget.contains(next)) {
            setFocusPaused(false)
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') {
            event.preventDefault()
            stepBy(-1)
          } else if (event.key === 'ArrowRight') {
            event.preventDefault()
            stepBy(1)
          }
        }}
      >
        {items.map((item, index) => {
          const offset = circularOffset(index, active, count)
          if (Math.abs(offset) > 2) return null
          const distance = Math.abs(offset)
          const portrait = isPortrait(item.image)
          const isCentre = offset === 0
          return (
            <motion.div
              key={`${item.image}-${index}`}
              role={isCentre ? 'group' : undefined}
              aria-roledescription={isCentre ? 'slide' : undefined}
              aria-label={isCentre ? `${index + 1} of ${count}` : undefined}
              aria-hidden={isCentre ? undefined : 'true'}
              className="absolute left-1/2 top-1/2"
              style={{ width: centreWidth, zIndex: 30 - distance * 10 }}
              initial={false}
              animate={{
                x: offset * stepPx,
                y: distance * 10,
                transition,
              }}
            >
              <motion.button
                type="button"
                tabIndex={isCentre ? 0 : -1}
                aria-label={
                  isCentre
                    ? `Open photo ${index + 1} of ${count}: ${item.caption}`
                    : `Show photo ${index + 1} of ${count}: ${item.caption}`
                }
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.6}
                dragMomentum={false}
                onDragEnd={(_event, info) => {
                  lastDragEndRef.current = Date.now()
                  if (info.offset.x < -DRAG_THRESHOLD_PX) stepBy(1)
                  else if (info.offset.x > DRAG_THRESHOLD_PX) stepBy(-1)
                }}
                onClick={() => {
                  if (Date.now() - lastDragEndRef.current < 250) return
                  if (isCentre) onOpen(index)
                  else {
                    advanceTokenRef.current++
                    setActive(index)
                  }
                }}
                initial={false}
                animate={{
                  x: '-50%',
                  y: '-50%',
                  scale: SCALE_BY_OFFSET[distance],
                  opacity: OPACITY_BY_OFFSET[distance],
                  transition,
                }}
                className={cn(
                  'block aspect-[4/3] w-full overflow-hidden rounded-[1.25rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2',
                  portrait ? 'bg-cream' : 'bg-white',
                  isCentre ? 'shadow-lifted' : 'shadow-soft',
                )}
              >
                <SmartImage
                  imageKey={item.image}
                  alt={item.alt}
                  sizes="(min-width: 768px) 40vw, 70vw"
                  className={portrait ? 'h-full w-full object-contain' : 'h-full w-full object-cover'}
                />
              </motion.button>
            </motion.div>
          )
        })}
      </div>

      <div className="mt-2 flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => stepBy(-1)}
          aria-label="Previous photo"
          className="grid size-11 place-items-center rounded-full border border-charcoal/15 bg-white text-charcoal transition-colors hover:border-wine/40 hover:text-wine focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <div role="group" aria-label="Choose photo" className="flex items-center gap-1.5">
          {items.map((item, index) => (
            <button
              key={`${item.image}-${index}`}
              type="button"
              onClick={() => {
                advanceTokenRef.current++
                setActive(index)
              }}
              aria-label={`Show photo ${index + 1} of ${count}: ${item.caption}`}
              aria-current={index === active ? 'true' : undefined}
              className="grid size-8 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <span
                aria-hidden
                className={cn(
                  'h-1.5 rounded-full transition-all duration-300',
                  index === active ? 'w-4 bg-wine' : 'w-1.5 bg-charcoal/25 hover:bg-charcoal/45',
                )}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => stepBy(1)}
          aria-label="Next photo"
          className="grid size-11 place-items-center rounded-full border border-charcoal/15 bg-white text-charcoal transition-colors hover:border-wine/40 hover:text-wine focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <ChevronRight className="size-5" aria-hidden />
        </button>
        <span aria-live="polite" className="sr-only">
          {active + 1} of {count}
        </span>
      </div>
    </div>
  )
}

import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { motion, useAnimationControls, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { fadeUp, stagger } from '@/lib/motion'
import { cn } from '@/lib/utils'

const SLIDE_INTERVAL_MS = 4500
const IMAGE_READY_TIMEOUT_MS = 3000
const FADE_DURATION_MS = SLIDE_INTERVAL_MS < 2500 ? SLIDE_INTERVAL_MS * 0.4 : 1200
const FADE_DURATION_S = FADE_DURATION_MS / 1000

export interface HeroGalleryPhoto {
  src: string
  srcSet?: string
  width: number
  height: number
  alt: string
  focalPoint?: string
}

interface HeroGalleryProps {
  photos: HeroGalleryPhoto[]
  eyebrow: ReactNode
  headline: ReactNode
  text?: ReactNode
  actions?: ReactNode
  details?: ReactNode
  sizes?: string
  mobileFit?: 'contain' | 'cover'
  /** Desktop hero height: clamp(minHeightPx, 100svh - headerOffsetPx, 760px). Defaults reproduce the group hero exactly. */
  headerOffsetPx?: number
  /** Header offset between 1180px and 1279px viewport width (e.g. when a pill row is visible). */
  narrowHeaderOffsetPx?: number
  minHeightPx?: number
  /** Let the text panel grow past the photo height instead of fixing it to the photo height. */
  panelGrow?: boolean
}

type SlideRole = 'current' | 'previous' | 'hidden'
type SlideControls = ReturnType<typeof useAnimationControls>

interface HeroSlideProps {
  photo: HeroGalleryPhoto
  index: number
  role: SlideRole
  fadeRequestId: number | null
  reduceMotion: boolean
  controlsRef: { current: Array<SlideControls | null> }
  onFadeComplete: (index: number, requestId: number) => void
  sizes: string
  mobileFit: 'contain' | 'cover'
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
        try {
          image.decode().then(
            () => finish(true),
            () => finish(false),
          )
        } catch {
          finish(false)
        }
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

function HeroSlide({
  photo,
  index,
  role,
  fadeRequestId,
  reduceMotion,
  controlsRef,
  onFadeComplete,
  sizes,
  mobileFit,
}: HeroSlideProps) {
  const controls = useAnimationControls()

  useLayoutEffect(() => {
    controlsRef.current[index] = controls
    return () => {
      if (controlsRef.current[index] === controls) controlsRef.current[index] = null
    }
  }, [controls, controlsRef, index])

  useLayoutEffect(() => {
    controls.stop()

    if (fadeRequestId === null) {
      controls.set({ opacity: role === 'hidden' ? 0 : 1 })
      return
    }

    if (reduceMotion) {
      controls.set({ opacity: 1 })
      return
    }

    controls.set({ opacity: 0 })
    void controls.start({ opacity: 1 }, { duration: FADE_DURATION_S, ease: 'easeInOut' })
  }, [controls, fadeRequestId, reduceMotion, role])

  const zIndex = role === 'current' ? 20 : role === 'previous' ? 10 : 0
  const style = {
    zIndex,
    ...(photo.focalPoint ? { '--photo-focal': photo.focalPoint } : {}),
  } as CSSProperties

  return (
    <motion.img
      src={photo.src}
      srcSet={photo.srcSet}
      sizes={sizes}
      width={photo.width}
      height={photo.height}
      alt={photo.alt}
      loading="eager"
      fetchPriority={index === 0 ? 'high' : undefined}
      decoding="async"
      aria-hidden={role === 'current' ? undefined : 'true'}
      initial={{ opacity: index === 0 ? 1 : 0 }}
      animate={controls}
      onAnimationComplete={() => {
        if (fadeRequestId !== null) onFadeComplete(index, fadeRequestId)
      }}
      style={style}
      className={
        mobileFit === 'cover'
          ? 'absolute inset-0 size-full object-cover [object-position:var(--photo-focal,50%_50%)]'
          : 'absolute inset-0 size-full object-contain min-[1180px]:object-cover min-[1180px]:[object-position:var(--photo-focal,50%_50%)]'
      }
    />
  )
}

interface GalleryState {
  current: number
  previous: number
  pending: number | null
  requestId: number
  fading: boolean
}

export function HeroGallery({
  photos,
  eyebrow,
  headline,
  text,
  actions,
  details,
  sizes = '100vw',
  mobileFit = 'contain',
  headerOffsetPx = 81,
  narrowHeaderOffsetPx,
  minHeightPx = 520,
  panelGrow = false,
}: HeroGalleryProps) {
  const reduceMotion = useReducedMotion() ?? false
  const count = photos.length
  const [gallery, setGallery] = useState<GalleryState>({
    current: 0,
    previous: 0,
    pending: null,
    requestId: 0,
    fading: false,
  })
  const galleryRef = useRef(gallery)
  const controlsRef = useRef<Array<SlideControls | null>>([])
  const readyImagesRef = useRef(new Map<string, Promise<boolean>>())
  const skipFailedAttemptRef = useRef<(index: number, requestId: number) => void>(() => {})
  const keyboardModalityRef = useRef(false)
  const reduceMotionRef = useRef(reduceMotion)
  reduceMotionRef.current = reduceMotion

  const [photoHovered, setPhotoHovered] = useState(false)
  const [controlFocused, setControlFocused] = useState(false)
  const [pageVisible, setPageVisible] = useState(() => document.visibilityState === 'visible')
  const [timerResetKey, setTimerResetKey] = useState(0)

  const applyGallery = useCallback((next: GalleryState) => {
    galleryRef.current = next
    setGallery(next)
  }, [])

  const ensureImageReady = useCallback((src: string) => {
    const cache = readyImagesRef.current
    const existing = cache.get(src)
    if (existing) return existing
    const promise = waitForImageReady(src)
    cache.set(src, promise)
    void promise.then((ready) => {
      if (!ready && cache.get(src) === promise) cache.delete(src)
    })
    return promise
  }, [])

  const activateWhenReady = useCallback(
    (index: number, requestId: number) => {
      const photo = photos[index]
      if (!photo) return
      void ensureImageReady(photo.src).then((ready) => {
        const latest = galleryRef.current
        if (latest.requestId !== requestId || latest.pending !== index || latest.fading) return

        if (!ready) {
          skipFailedAttemptRef.current(index, requestId)
          return
        }

        if (reduceMotionRef.current) {
          const targetControls = controlsRef.current[index]
          targetControls?.stop()
          targetControls?.set({ opacity: 1 })
          applyGallery({
            current: index,
            previous: index,
            pending: null,
            requestId,
            fading: false,
          })
          return
        }

        applyGallery({
          current: index,
          previous: latest.current,
          pending: null,
          requestId,
          fading: true,
        })
      })
    },
    [applyGallery, ensureImageReady, photos],
  )

  const handleFadeComplete = useCallback(
    (index: number, requestId: number) => {
      const latest = galleryRef.current
      if (!latest.fading || latest.requestId !== requestId || latest.current !== index) return
      applyGallery({
        current: latest.current,
        previous: latest.current,
        pending: null,
        requestId: latest.requestId,
        fading: false,
      })
    },
    [applyGallery],
  )

  const requestMove = useCallback(
    (resolveTarget: (latest: number) => number) => {
      if (count === 0) return
      const latest = galleryRef.current
      const anchor = latest.pending ?? latest.current
      const target = ((resolveTarget(anchor) % count) + count) % count

      if (latest.fading) {
        if (target === latest.current) return
        const currentControls = controlsRef.current[latest.current]
        currentControls?.stop()
        currentControls?.set({ opacity: 1 })
        const requestId = latest.requestId + 1
        applyGallery({
          current: latest.current,
          previous: latest.current,
          pending: target,
          requestId,
          fading: false,
        })
        activateWhenReady(target, requestId)
        return
      }

      if (target === latest.current) {
        if (latest.pending !== null) {
          applyGallery({
            ...latest,
            previous: latest.current,
            pending: null,
            requestId: latest.requestId + 1,
            fading: false,
          })
        }
        return
      }

      if (target === latest.pending) return

      const requestId = latest.requestId + 1
      applyGallery({
        ...latest,
        previous: latest.current,
        pending: target,
        requestId,
        fading: false,
      })
      activateWhenReady(target, requestId)
    },
    [activateWhenReady, applyGallery, count],
  )

  skipFailedAttemptRef.current = (failedIndex, requestId) => {
    const latest = galleryRef.current
    if (latest.requestId !== requestId || latest.pending !== failedIndex || latest.fading) return
    requestMove((anchor) => anchor + 1)
  }

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      keyboardModalityRef.current = false
      setControlFocused(false)
      if (event.pointerType !== 'mouse') setPhotoHovered(false)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab') keyboardModalityRef.current = true
    }
    window.addEventListener('pointerdown', handlePointerDown, true)
    window.addEventListener('keydown', handleKeyDown, true)
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown, true)
      window.removeEventListener('keydown', handleKeyDown, true)
    }
  }, [])

  useEffect(() => {
    const handleVisibilityChange = () => {
      const visible = document.visibilityState === 'visible'
      setPageVisible(visible)
      if (!visible) setPhotoHovered(false)
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [])

  useEffect(() => {
    if (!reduceMotion) return
    const latest = galleryRef.current
    if (!latest.fading) return
    const currentControls = controlsRef.current[latest.current]
    currentControls?.stop()
    currentControls?.set({ opacity: 1 })
    applyGallery({
      current: latest.current,
      previous: latest.current,
      pending: null,
      requestId: latest.requestId,
      fading: false,
    })
  }, [applyGallery, reduceMotion])

  useEffect(() => {
    if (reduceMotion || !pageVisible || photoHovered || controlFocused || count < 2) return
    const timer = window.setTimeout(() => {
      try {
        requestMove((value) => (value + 1) % count)
      } finally {
        setTimerResetKey((value) => value + 1)
      }
    }, SLIDE_INTERVAL_MS)
    return () => window.clearTimeout(timer)
  }, [count, controlFocused, pageVisible, photoHovered, reduceMotion, requestMove, timerResetKey])

  useEffect(() => {
    if (count < 2) return
    const anchor = gallery.pending ?? gallery.current
    const next = photos[(anchor + 1) % count]
    if (!next) return
    void ensureImageReady(next.src)
  }, [count, ensureImageReady, gallery.current, gallery.pending, photos])

  const show = (next: number) => {
    if (count === 0) return
    requestMove(() => next)
    setTimerResetKey((value) => value + 1)
  }

  const step = (delta: number) => {
    if (count === 0) return
    requestMove((current) => current + delta)
    setTimerResetKey((value) => value + 1)
  }

  const activeIndex = gallery.pending ?? gallery.current

  const usesCustomHeight =
    headerOffsetPx !== 81 || minHeightPx !== 520 || narrowHeaderOffsetPx !== undefined

  return (
    <section
      className={
        usesCustomHeight
          ? 'text-ivory min-[1180px]:flex min-[1180px]:w-full business-hero-height'
          : 'text-ivory min-[1180px]:flex min-[1180px]:w-full min-[1180px]:[--hero-h:clamp(520px,calc(100svh_-_81px),760px)]'
      }
      style={
        usesCustomHeight
          ? ({
              '--hero-h-min': `${minHeightPx}px`,
              '--hero-header-offset': `${headerOffsetPx}px`,
              ...(narrowHeaderOffsetPx !== undefined
                ? { '--hero-header-offset-narrow': `${narrowHeaderOffsetPx}px` }
                : {}),
            } as CSSProperties)
          : undefined
      }
    >
      <div
        className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-neutral-900 min-[1180px]:h-[var(--hero-h)] min-[1180px]:w-[calc(var(--hero-h)/0.75)] min-[1180px]:flex-none"
        onPointerOver={(event) => {
          if (event.pointerType !== 'mouse') return
          const target = event.target
          const overControls =
            target instanceof Element && target.closest('[data-hero-controls]') !== null
          setPhotoHovered(!overControls)
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') setPhotoHovered(false)
        }}
        onPointerCancel={(event) => {
          if (event.pointerType === 'mouse') setPhotoHovered(false)
        }}
      >
        {photos.map((photo, itemIndex) => {
          const role: SlideRole =
            itemIndex === gallery.current
              ? 'current'
              : itemIndex === gallery.previous
                ? 'previous'
                : 'hidden'
          const fadeRequestId =
            gallery.fading && itemIndex === gallery.current ? gallery.requestId : null

          return (
            <HeroSlide
              key={photo.src}
              photo={photo}
              index={itemIndex}
              role={role}
              fadeRequestId={fadeRequestId}
              reduceMotion={reduceMotion}
              controlsRef={controlsRef}
              onFadeComplete={handleFadeComplete}
              sizes={sizes}
              mobileFit={mobileFit}
            />
          )
        })}

        {count > 1 && (
          <div
            data-hero-controls
            className="absolute bottom-5 right-5 z-30 hidden items-center gap-1.5 min-[1180px]:flex"
            onFocus={(event) => {
              if (event.target instanceof Element && keyboardModalityRef.current) {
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
              {photos.map((item, itemIndex) => (
                <button
                  key={item.src}
                  type="button"
                  onClick={() => show(itemIndex)}
                  aria-label={`Show photo ${itemIndex + 1} of ${count}`}
                  aria-current={itemIndex === activeIndex ? 'true' : undefined}
                  className="grid size-9 place-items-center rounded-full border border-white/20 bg-wine-900 shadow-[0_8px_20px_-8px_rgba(20,4,10,0.6)] transition-colors hover:bg-wine-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
                >
                  <span
                    aria-hidden
                    className={cn(
                      'h-1.5 rounded-full transition-all duration-300',
                      itemIndex === activeIndex ? 'w-4 bg-gold-light' : 'w-1.5 bg-ivory/50',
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

      <div
        className={
          panelGrow
            ? 'w-full bg-wine-900 min-[1180px]:flex min-[1180px]:min-h-[var(--hero-h)] min-[1180px]:min-w-0 min-[1180px]:flex-1 min-[1180px]:items-center min-[1180px]:px-12 min-[1180px]:py-12 min-[1600px]:px-16'
            : 'w-full bg-wine-900 min-[1180px]:flex min-[1180px]:h-[var(--hero-h)] min-[1180px]:min-w-0 min-[1180px]:flex-1 min-[1180px]:items-center min-[1180px]:px-12 min-[1180px]:py-12 min-[1600px]:px-16'
        }
      >
        <div className="container-x min-[1180px]:max-w-none min-[1180px]:px-0">
          <div className="w-full rounded-[2rem] bg-wine-900 p-6 sm:p-8 min-[1180px]:rounded-none min-[1180px]:bg-transparent min-[1180px]:p-0">
            <motion.div
              variants={stagger}
              initial="hidden"
              animate="show"
              className="min-[1180px]:w-full"
            >
              <div>
                <motion.p variants={fadeUp} className="eyebrow-gold-light">
                  {eyebrow}
                </motion.p>
                <motion.h1
                  variants={fadeUp}
                  className="mt-5 text-[clamp(2rem,7vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ivory [text-shadow:0_1px_2px_rgba(20,4,10,0.45),0_2px_12px_rgba(20,4,10,0.35)] min-[1180px]:mt-3 min-[1180px]:text-[clamp(1.75rem,3.4vw,3rem)] min-[1180px]:[text-shadow:none]"
                >
                  {headline}
                </motion.h1>
                {text !== undefined && (
                  <motion.p
                    variants={fadeUp}
                    className="mt-6 max-w-[640px] text-base leading-relaxed text-ivory [text-shadow:0_1px_2px_rgba(20,4,10,0.5),0_1px_8px_rgba(20,4,10,0.35)] sm:text-lg min-[1180px]:mt-3 min-[1180px]:[text-shadow:none]"
                  >
                    {text}
                  </motion.p>
                )}
              </div>

              {actions !== undefined && (
                <motion.div variants={fadeUp} className="mt-8">
                  {actions}
                </motion.div>
              )}

              {details !== undefined && (
                <motion.div variants={fadeUp} className="mt-8">
                  {details}
                </motion.div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}

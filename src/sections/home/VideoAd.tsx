import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Play } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { bakeryHref } from '@/data/bakery'
import { fadeUp, stagger, viewportOnce } from '@/lib/motion'

const videoSrc = '/videos/gezeora-ad-30s-web.mp4'
const poster = '/images/opt/hero/big-dad-dboss-bread-display-960.webp'

export function VideoAd() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [active, setActive] = useState(false)

  const play = () => {
    setActive(true)
    window.setTimeout(() => {
      void videoRef.current?.play().catch(() => undefined)
    }, 60)
  }

  return (
    <section className="section-y relative overflow-hidden bg-wine-900 text-white">
      <div aria-hidden className="pointer-events-none absolute -left-40 top-10 size-[32rem] rounded-full bg-accent/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-32 bottom-0 size-[26rem] rounded-full bg-gold/10 blur-3xl" />

      <div className="container-x relative">
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14"
        >
          <motion.div variants={fadeUp}>
            <p className="eyebrow-gold-light">Watch the range</p>
            <h2 className="mt-4 text-[clamp(2rem,4vw,3.2rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
              See our breads in motion.
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-white/60 sm:text-lg">
              A 30-second look at the Big Dad, D-Boss, Gezeora, 12 Hours and Rich Dad favourites we
              baked fresh every day.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink to={bakeryHref('/shop')} variant="ivory" size="lg">
                Shop the range
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink to={bakeryHref('/shop?brand=big-dad')} variant="outlineLight" size="lg">
                Explore Big Dad
              </ButtonLink>
            </div>
            <p className="mt-5 text-xs text-white/65">
              The video stays paused until you press play.
            </p>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-black shadow-lifted"
          >
            <video
              ref={videoRef}
              src={active ? videoSrc : undefined}
              poster={poster}
              preload="none"
              playsInline
              controls={active}
              aria-label="30-second bakery advert"
              className="aspect-video w-full bg-black object-cover"
              onPlay={() => setActive(true)}
            />

            {!active && (
              <button
                type="button"
                onClick={play}
                aria-label="Play the bakery advert"
                className="absolute inset-0 grid place-items-center bg-ink/25 transition-colors hover:bg-ink/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
              >
                <motion.span
                  animate={{ scale: [1, 1.06, 1] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                  className="grid size-20 place-items-center rounded-full bg-white/95 text-accent shadow-lifted motion-reduce:animate-none"
                >
                  <Play className="size-7 fill-current" aria-hidden />
                </motion.span>
              </button>
            )}
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

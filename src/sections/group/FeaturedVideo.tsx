import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ButtonLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { fadeUp, stagger, viewportOnce } from '@/lib/motion'

const videoSrc = '/videos/gezeora-ad-30s-web.mp4'
const poster = '/images/opt/hero/big-dad-dboss-bread-display-960.webp'

export function FeaturedVideo() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [active, setActive] = useState(false)

  const play = () => {
    setActive(true)
    window.setTimeout(() => {
      void videoRef.current?.play().catch(() => undefined)
    }, 60)
  }

  return (
    <section className="section-y relative overflow-hidden bg-wine text-ivory">
      <div aria-hidden className="pointer-events-none absolute -left-40 top-10 size-[30rem] rounded-full bg-gold/15 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-32 bottom-0 size-[26rem] rounded-full bg-ivory/10 blur-3xl" />

      <div className="container-x relative">
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14"
        >
          <motion.div variants={fadeUp}>
            <p className="eyebrow-gold eyebrow-gold-light">Featured business</p>
            <h2 className="mt-4 text-[clamp(2rem,4vw,3.2rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
              Gezeora Commercial Enterprise Bakery Warri.
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-ivory/70 sm:text-lg">
              See the Big Dad, D-Boss, Gezeora, 12 Hours and Rich Dad favourites in our 30-second advert.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink
                to="/businesses/big-dad-bakery-warri"
                variant="ivory"
                size="lg"
              >
                Visit the bakery
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <Link
                to="/contact"
                state={{ subject: 'Video transcript request' }}
                className="inline-flex min-h-12 items-center rounded-full border border-gold/40 px-6 text-sm font-semibold text-ivory transition-colors hover:border-gold-light hover:bg-white/5"
              >
                Request a transcript
              </Link>
            </div>
            <p className="mt-5 text-xs text-ivory/50">
              The video stays paused until you press play.
            </p>
          </motion.div>

          <Reveal delay={0.1}>
            <div className="relative overflow-hidden rounded-[2rem] border border-gold/25 bg-black shadow-lifted">
              <video
                ref={videoRef}
                src={active ? videoSrc : undefined}
                poster={poster}
                preload="none"
                playsInline
                controls={active}
                aria-label="30-second Gezeora bakery advert"
                onPlay={() => setActive(true)}
                className="aspect-video w-full bg-black object-cover"
              />

              {!active && (
                <button
                  type="button"
                  onClick={play}
                  aria-label="Play the Gezeora bakery advert"
                  className="absolute inset-0 grid place-items-center bg-wine-900/35 transition-colors hover:bg-wine-900/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-wine"
                >
                  <motion.span
                    animate={{ scale: [1, 1.06, 1] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                    className="grid size-20 place-items-center rounded-full bg-ivory text-wine shadow-lifted motion-reduce:animate-none"
                  >
                    <Play className="size-7 fill-current" aria-hidden />
                  </motion.span>
                </button>
              )}
            </div>
          </Reveal>
        </motion.div>
      </div>
    </section>
  )
}

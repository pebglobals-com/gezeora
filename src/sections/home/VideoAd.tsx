import { useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Play, Volume2, VolumeX } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { fadeUp, stagger, viewportOnce } from '@/lib/motion'

export function VideoAd() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const reduceMotion = useReducedMotion() ?? false
  const [muted, setMuted] = useState(true)
  const [playing, setPlaying] = useState(false)

  const toggleSound = () => {
    const video = videoRef.current
    if (!video) return
    video.muted = !video.muted
    setMuted(video.muted)
    if (video.paused) void video.play().catch(() => undefined)
  }

  const play = () => {
    void videoRef.current?.play().catch(() => undefined)
  }

  return (
    <section className="section-y relative overflow-hidden bg-ink text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 top-10 size-[32rem] rounded-full bg-royal-600/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 bottom-0 size-[26rem] rounded-full bg-aqua/10 blur-3xl"
      />

      <div className="container-x relative">
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14"
        >
          <motion.div variants={fadeUp}>
            <p className="eyebrow eyebrow-light">Watch the range</p>
            <h2 className="mt-4 text-[clamp(2rem,4vw,3.2rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
              See Gezeora breads in motion.
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-white/60 sm:text-lg">
              A 30-second look at the Big Dad, D-Boss, Gezeora and 12 Hours favourites we
              bake in Warri.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink to="/shop" variant="white" size="lg">
                Shop the range
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink to="/shop?brand=big-dad" variant="outlineLight" size="lg">
                Explore Big Dad
              </ButtonLink>
            </div>
            <p className="mt-5 text-xs leading-relaxed text-white/40">
              Autoplay runs silently. Use “Turn on voiceover” to hear the narration.
            </p>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-black shadow-lifted"
          >
            <video
              ref={videoRef}
              src="/videos/gezeora-ad-30s-web.mp4"
              poster="/images/opt/hero/big-dad-dboss-bread-display-960.webp"
              controls
              autoPlay={!reduceMotion}
              muted={muted}
              playsInline
              preload="metadata"
              aria-label="30-second Gezeora bread advert"
              className="aspect-video w-full bg-black object-cover"
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
            />

            <div className="absolute left-4 top-4">
              <button
                type="button"
                onClick={toggleSound}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-ink/70 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-ink/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aqua focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
              >
                {muted ? (
                  <VolumeX className="size-4" aria-hidden />
                ) : (
                  <Volume2 className="size-4" aria-hidden />
                )}
                {muted ? 'Turn on voiceover' : 'Voiceover on'}
              </button>
            </div>

            {!playing && (
              <div className="pointer-events-none absolute inset-0 grid place-items-center bg-ink/20">
                <button
                  type="button"
                  onClick={play}
                  aria-label="Play advert"
                  className="pointer-events-auto grid size-16 place-items-center rounded-full bg-white/90 text-royal-700 shadow-lifted backdrop-blur transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aqua"
                >
                  <Play className="size-6 fill-current" aria-hidden />
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

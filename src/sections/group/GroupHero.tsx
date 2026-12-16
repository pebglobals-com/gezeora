import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { ButtonAnchor } from '@/components/ui/Button'
import { group } from '@/data/group'
import { officePhotos } from '@/data/office'
import { fadeUp, stagger } from '@/lib/motion'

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
      className="relative bg-wine-900 text-ivory md:flex md:min-h-[88svh] md:items-center md:overflow-hidden"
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

      <div className="relative w-full md:py-14 lg:py-16">
        <div className="container-x">
          <div className="w-full rounded-[2rem] bg-wine-900 p-6 sm:p-8 md:max-w-[560px] md:p-10 lg:p-12">
            <motion.div variants={stagger} initial="hidden" animate="show">
              <motion.p variants={fadeUp} className="eyebrow-gold-light">
                {group.name}
              </motion.p>
              <motion.h1
                variants={fadeUp}
                className="mt-5 text-[clamp(2rem,7vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ivory"
              >
                One group.
                <br />
                <span className="text-gold-light">Quality in everything.</span>
              </motion.h1>
              <motion.p
                variants={fadeUp}
                className="mt-6 text-base leading-relaxed text-ivory sm:text-lg"
              >
                {group.shortDescription}
              </motion.p>
              <motion.div variants={fadeUp} className="mt-8">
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

import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { ButtonAnchor } from '@/components/ui/Button'
import { group } from '@/data/group'
import { officePhotos } from '@/data/office'
import { fadeUp, stagger } from '@/lib/motion'

export function GroupHero() {
  const photo = officePhotos[0]

  return (
    <section className="relative flex min-h-[92svh] items-end overflow-hidden bg-wine-950 text-ivory lg:min-h-[88svh]">
      {photo && (
        <img
          src={photo.src}
          srcSet={photo.srcSet}
          sizes="100vw"
          width={photo.width}
          height={photo.height}
          alt={photo.alt}
          className="absolute inset-0 size-full object-cover"
        />
      )}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-wine-950/95 via-wine-950/65 to-wine-950/20"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-r from-wine-950/70 via-wine-950/20 to-transparent"
      />

      <div className="container-x relative pb-16 pt-40 sm:pb-20">
        <motion.div variants={stagger} initial="hidden" animate="show" className="max-w-3xl">
          <motion.p variants={fadeUp} className="eyebrow-gold-light">
            {group.name}
          </motion.p>
          <motion.h1
            variants={fadeUp}
            className="mt-5 text-[clamp(2rem,8vw,5rem)] font-semibold leading-[1.02] tracking-[-0.03em]"
          >
            One group.
            <br />
            <span className="text-gold-light">Quality in everything.</span>
          </motion.h1>
          <motion.p
            variants={fadeUp}
            className="mt-6 max-w-xl text-base leading-relaxed text-ivory/85 sm:text-lg"
          >
            {group.shortDescription}
          </motion.p>
          <motion.div variants={fadeUp} className="mt-9">
            <ButtonAnchor href="#businesses" variant="wine" size="lg">
              Our Businesses
              <ArrowRight className="size-4" aria-hidden />
            </ButtonAnchor>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

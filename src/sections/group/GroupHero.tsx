import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, MapPin, MessageCircle } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { SmartImage } from '@/components/ui/SmartImage'
import { businesses } from '@/data/businesses'
import { group } from '@/data/group'
import { easeOut, fadeUp, stagger } from '@/lib/motion'
import { OfficeGallery } from './OfficeGallery'

export function GroupHero() {
  const { scrollY } = useScroll()
  const shapeY = useTransform(scrollY, [0, 700], [0, -70])
  const collageY = useTransform(scrollY, [0, 700], [0, 48])

  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-gradient-to-b from-ivory via-cream to-ivory pt-10">
      <motion.div aria-hidden style={{ y: shapeY }} className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 top-10 size-[30rem] rounded-full bg-wine/[0.08] blur-3xl" />
        <div className="absolute -right-24 top-1/3 size-[26rem] rounded-full bg-gold/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 size-[22rem] rounded-full bg-wine/[0.05] blur-3xl" />
        <div className="absolute right-[12%] top-[12%] size-24 rotate-12 rounded-3xl border border-wine/10" />
        <div className="absolute bottom-[18%] left-[8%] size-16 -rotate-12 rounded-2xl border border-gold/30" />
      </motion.div>

      <div className="container-x relative grid w-full items-center gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:py-20">
        <motion.div variants={stagger} initial="hidden" animate="show">
          <motion.div variants={fadeUp} className="inline-flex items-center gap-3 rounded-2xl border border-wine/10 bg-white/70 px-3 py-2 shadow-soft backdrop-blur">
            <SmartImage
              imageKey="logo/gezeora-logo-primary"
              alt="Gezeora"
              sizes="130px"
              className="h-7 w-auto"
            />
            <span className="hidden text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal/50 sm:inline">
              Six businesses · One group
            </span>
          </motion.div>

          <motion.p variants={fadeUp} className="eyebrow-gold mt-8">
            Nationwide coverage
          </motion.p>
          <motion.h1
            variants={fadeUp}
            className="mt-4 max-w-2xl text-[clamp(2.8rem,5.8vw,5.2rem)] font-semibold leading-[0.97] tracking-[-0.04em] text-charcoal"
          >
            One group.
            <br />
            <span className="whitespace-nowrap text-[0.83em] leading-[1.169]">
              Nationwide coverage.
            </span>
            <br />
            <span className="text-wine">Quality in everything.</span>
          </motion.h1>
          <motion.p
            variants={fadeUp}
            className="mt-6 max-w-xl text-base leading-relaxed text-charcoal/65 sm:text-lg"
          >
            {group.shortDescription} Across our six businesses, we serve customers nationwide.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/businesses" variant="wine" size="lg">
              Explore Our Businesses
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink to="/contact" variant="ivory" size="lg">
              <MessageCircle className="size-4" aria-hidden />
              Contact Us
            </ButtonLink>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-charcoal/65"
          >
            <span className="inline-flex items-center gap-2">
              <span className="grid size-7 place-items-center rounded-full bg-wine/10 font-bold text-wine">
                {businesses.length}
              </span>
              businesses in the family
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="size-4 text-gold-dark" aria-hidden />
              Nationwide coverage
            </span>
            <ButtonLink to="/contact" variant="ghost" size="sm">
              Contact details
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: easeOut, delay: 0.15 }}
          style={{ y: collageY }}
          className="relative"
        >
          <OfficeGallery />
        </motion.div>
      </div>
    </section>
  )
}

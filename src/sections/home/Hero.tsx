import { motion } from 'framer-motion'
import { ArrowRight, Clock3, MessageCircle } from 'lucide-react'
import { ButtonAnchor, ButtonLink } from '@/components/ui/Button'
import { RatingStars } from '@/components/ui/RatingStars'
import { SmartImage } from '@/components/ui/SmartImage'
import { bakery, bakeryHref, bakeryWaLink } from '@/data/bakery'
import { easeOut, fadeUp, stagger } from '@/lib/motion'
import { HeroGallery } from './HeroGallery'

export function Hero() {
  const rating = bakery.rating
  const orderHref = bakeryWaLink('I would like to place an order.')
  return (
    <section className="relative overflow-hidden bg-mist">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 top-[-12rem] size-[34rem] rounded-full bg-royal-600/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 top-24 size-[28rem] rounded-full bg-aqua/15 blur-3xl"
      />

      <div className="container-x relative pb-16 pt-10 sm:pt-14 lg:pb-24 lg:pt-16">
        <div className="grid items-center gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10">
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="max-w-xl"
          >
            <motion.p variants={fadeUp} className="eyebrow">
              Warri, Delta State · Big Dad Bakery
            </motion.p>
            <motion.h1
              variants={fadeUp}
              className="mt-4 text-[clamp(2.7rem,5.4vw,4.6rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-ink"
            >
              Good bread.
              <br />
              <span className="text-gradient">Honest standards.</span>
            </motion.h1>
            <motion.p
              variants={fadeUp}
              className="mt-5 max-w-md text-base leading-relaxed text-ink/60 sm:text-lg"
            >
              From Big Dad and D-Boss loaves to Gezeora Whole Wheat and 12 Hours bread,
              we bake bromate-free, saccharine-free favourites for homes and retailers
              across Warri.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink to={bakeryHref('/shop')} size="lg">
                Explore the range
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              {orderHref && (
                <ButtonAnchor
                  href={orderHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="secondary"
                  size="lg"
                >
                  <MessageCircle className="size-4" aria-hidden />
                  Order on WhatsApp
                </ButtonAnchor>
              )}
            </motion.div>
            <motion.div
              variants={fadeUp}
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3"
            >
              <div className="flex items-center gap-2.5">
                <RatingStars rating={rating!.value} />
                <span className="text-sm text-ink/60">
                  <strong className="font-semibold text-ink">{rating!.value}</strong> from{' '}
                  {rating!.reviewCount} reviews
                </span>
              </div>
              <span aria-hidden className="hidden h-4 w-px bg-ink/10 sm:block" />
              <p className="flex items-center gap-1.5 text-sm text-ink/60">
                <Clock3 className="size-4 text-royal-600" aria-hidden />
                Open daily · 8AM–6PM
              </p>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: easeOut, delay: 0.15 }}
            className="relative"
          >
            <div className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-white shadow-lifted sm:rounded-[2.5rem]">
              <HeroGallery />
            </div>

            <div className="absolute -top-4 right-4 hidden items-center gap-2 rounded-2xl border border-white/70 bg-white/90 px-3.5 py-2.5 shadow-soft backdrop-blur sm:flex">
              <span className="size-2 rounded-full bg-[#25D366]" aria-hidden />
              <span className="text-xs font-semibold text-ink">Open 7 days a week</span>
            </div>

            <div className="absolute -bottom-6 left-4 hidden w-64 animate-float-slow items-center gap-3 rounded-2xl border border-white/70 bg-white/90 p-3 shadow-lifted backdrop-blur motion-reduce:animate-none md:flex">
              <span className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-royal-50">
                <SmartImage
                  imageKey="products/whole-wheat/gezeora-whole-wheat-bread-portrait"
                  alt="Gezeora Whole Wheat Bread"
                  sizes="56px"
                  className="h-full w-full object-contain p-1"
                />
              </span>
              <span>
                <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-royal-600">
                  Whole wheat
                </span>
                <span className="mt-0.5 block font-display text-sm font-semibold leading-snug text-ink">
                  Gezeora 100% Pure Wheat
                </span>
                <span className="block text-[11px] text-ink/50">Baked fresh in Warri</span>
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

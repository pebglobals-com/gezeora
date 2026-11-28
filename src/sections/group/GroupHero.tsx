import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, MapPin, MessageCircle } from 'lucide-react'
import { ButtonAnchor, ButtonLink } from '@/components/ui/Button'
import { SmartImage } from '@/components/ui/SmartImage'
import { businesses } from '@/data/businesses'
import { group, waLink } from '@/data/group'
import { easeOut, fadeUp, stagger } from '@/lib/motion'

const collage = [
  {
    key: 'hero/colorful-bakery-crates-display',
    alt: 'Colorful bakery crates filled with bread',
    className: 'col-span-7 row-span-2',
  },
  {
    key: 'hero/big-dad-dboss-bread-display',
    alt: 'Display of Big Dad and D-Boss bread packs',
    className: 'col-span-5',
  },
  {
    key: 'products/collection/big-dad-bread-package-collection',
    alt: 'Assortment of Big Dad, D-Boss and 12 hours bread packs',
    className: 'col-span-5',
  },
]

export function GroupHero() {
  const { scrollY } = useScroll()
  const shapeY = useTransform(scrollY, [0, 700], [0, -70])
  const collageY = useTransform(scrollY, [0, 700], [0, 48])

  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-gradient-to-b from-mist via-white to-mist pt-10">
      <motion.div aria-hidden style={{ y: shapeY }} className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 top-10 size-[30rem] rounded-full bg-accent/10 blur-3xl" />
        <div className="absolute -right-24 top-1/3 size-[26rem] rounded-full bg-aqua/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 size-[22rem] rounded-full bg-sun/10 blur-3xl" />
        <div className="absolute right-[12%] top-[12%] size-24 rotate-12 rounded-3xl border border-accent/10" />
        <div className="absolute bottom-[18%] left-[8%] size-16 -rotate-12 rounded-2xl border border-sun/25" />
      </motion.div>

      <div className="container-x relative grid w-full items-center gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:py-20">
        <motion.div variants={stagger} initial="hidden" animate="show">
          <motion.div variants={fadeUp} className="inline-flex items-center gap-3 rounded-2xl border border-ink/5 bg-white/80 px-3 py-2 shadow-soft backdrop-blur">
            <SmartImage
              imageKey="logo/gezeora-logo-primary"
              alt="Gezeora"
              sizes="130px"
              className="h-7 w-auto"
            />
            <span className="hidden text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/50 sm:inline">
              Six businesses · One group
            </span>
          </motion.div>

          <motion.p variants={fadeUp} className="eyebrow mt-8">
            Warri · Port Harcourt
          </motion.p>
          <motion.h1
            variants={fadeUp}
            className="mt-4 max-w-2xl text-[clamp(2.8rem,5.8vw,5.2rem)] font-semibold leading-[0.97] tracking-[-0.04em] text-ink"
          >
            One group.
            <br />
            Two cities.
            <br />
            <span className="text-gradient">Quality in everything.</span>
          </motion.h1>
          <motion.p
            variants={fadeUp}
            className="mt-6 max-w-xl text-base leading-relaxed text-ink/60 sm:text-lg"
          >
            Gezeora Commercial Enterprises Nigeria brings six businesses together to produce
            healthy food products and offer exceptional services to our customers.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/businesses" size="lg">
              Explore Our Businesses
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink to="/contact" variant="secondary" size="lg">
              <MessageCircle className="size-4" aria-hidden />
              Contact Us
            </ButtonLink>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-ink/60"
          >
            <span className="inline-flex items-center gap-2">
              <span className="grid size-7 place-items-center rounded-full bg-accent/10 font-bold text-accent">
                {businesses.length}
              </span>
              businesses in the family
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="size-4 text-accent" aria-hidden />
              Warri and Port Harcourt
            </span>
            <a
              href={waLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-semibold text-accent hover:underline"
            >
              {group.contact.phoneDisplay}
            </a>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: easeOut, delay: 0.15 }}
          style={{ y: collageY }}
          className="relative"
        >
          <div className="grid h-[22rem] grid-cols-12 grid-rows-2 gap-3 sm:h-[30rem] lg:h-[34rem]">
            {collage.map((item, index) => (
              <motion.div
                key={item.key}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: easeOut, delay: 0.25 + index * 0.12 }}
                className={`overflow-hidden rounded-[1.75rem] border border-white/80 bg-white shadow-lifted ${item.className} ${
                  index === 2 ? 'animate-float-slow motion-reduce:animate-none' : ''
                }`}
              >
                <SmartImage
                  imageKey={item.key}
                  alt={item.alt}
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="size-full object-cover"
                />
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: easeOut, delay: 0.7 }}
            className="absolute -bottom-5 -left-2 hidden rounded-2xl border border-white/80 bg-white/95 p-4 shadow-lifted backdrop-blur sm:block"
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
              Our culture
            </p>
            <p className="mt-1 font-display text-lg font-semibold text-ink">{group.culture}</p>
          </motion.div>

          <ButtonAnchor
            href={waLink('Hello Gezeora, I would like to speak with the group.')}
            target="_blank"
            rel="noopener noreferrer"
            variant="secondary"
            size="sm"
            className="absolute -right-2 bottom-4 hidden shadow-lifted lg:inline-flex"
          >
            <MessageCircle className="size-4" aria-hidden />
            Talk to us
          </ButtonAnchor>
        </motion.div>
      </div>
    </section>
  )
}

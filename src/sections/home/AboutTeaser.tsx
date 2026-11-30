import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { SmartImage } from '@/components/ui/SmartImage'
import { bakery, bakeryHref } from '@/data/bakery'
import { fadeUp, viewportOnce } from '@/lib/motion'

const stats = [
  { value: '4', label: 'Brands' },
  { value: '2', label: 'Product lines' },
  { value: '7', label: 'Days open' },
]

export function AboutTeaser() {
  return (
    <section id="about" className="section-y bg-mist">
      <div className="container-x">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportOnce}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <div className="overflow-hidden rounded-[2rem] border border-white/70 bg-white shadow-lifted">
              <SmartImage
                imageKey="production/macadams-rotary-oven"
                alt="Rotary oven inside the bakery in Warri"
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-8 -right-3 hidden w-56 overflow-hidden rounded-3xl border-4 border-mist shadow-lifted sm:block">
              <SmartImage
                imageKey="production/bakery-mixers-with-flour"
                alt="Industrial mixers filled with flour"
                sizes="224px"
                className="aspect-square w-full object-cover"
              />
            </div>
            <div className="absolute left-4 top-4 rounded-full border border-white/60 bg-white/85 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-royal-800 backdrop-blur">
              Inside the bakery
            </div>
          </motion.div>

          <div>
            <SectionHeading
              eyebrow="About Gezeora"
              title={
                <>
                  A Warri bakery built on{' '}
                  <span className="text-gradient">respect and quality.</span>
                </>
              }
            />
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={viewportOnce}
              className="mt-5 space-y-4 text-base leading-relaxed text-ink/60"
            >
              <p>
                {bakery.name} is part of Gezeora Commercial Enterprises Nigeria, a food
                producer based in Warri, Delta State. We bake bread and biscuits under
                four brands — Big Dad, D-Boss, Gezeora and 12 Hours.
              </p>
              <p>
                Our mission is to use innovative resources in producing healthy food
                products and offering exceptional services to our customers. That means
                careful production, hygienic processes and a team that treats every
                order with respect.
              </p>
            </motion.div>

            <dl className="mt-8 grid grid-cols-3 gap-3">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-ink/5 bg-white px-4 py-4 text-center shadow-soft"
                >
                  <dt className="sr-only">{stat.label}</dt>
                  <dd>
                    <span className="block font-display text-2xl font-semibold text-ink">
                      {stat.value}
                    </span>
                    <span className="mt-0.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-ink/45">
                      {stat.label}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to="/values" state={{ fromBusiness: bakery.slug }} variant="secondary">
                What we stand for
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink to="/about" state={{ fromBusiness: bakery.slug }} variant="ghost">
                About Gezeora
                <ArrowUpRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink to={bakeryHref('/shop')} variant="ghost">
                Explore products
                <ArrowUpRight className="size-4" aria-hidden />
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ButtonLink } from '@/components/ui/Button'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { SmartImage } from '@/components/ui/SmartImage'
import { bakeryHref } from '@/data/bakery'
import { brands } from '@/data/products'
import { fadeUp, stagger, viewportOnce } from '@/lib/motion'

export function BrandShowcase() {
  return (
    <section className="section-y bg-ivory">
      <div className="container-x">
        <SectionHeading tone="heritage"
          eyebrow="Our brands"
          title={
            <>
              Five names. <span className="text-wine">One standard.</span>
            </>
          }
          description="Big Dad, D-Boss, Gezeora, 12 Hours and Rich Dad — a family of breads baked fresh every day with the same care."
          action={
            <ButtonLink to={bakeryHref('/shop')} variant="ivory">
              View all products
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          }
        />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-10 overflow-hidden rounded-3xl border border-white/70 bg-white shadow-soft"
        >
          <SmartImage
            imageKey="hero/bread-brand-collection-banner"
            alt="Big Dad, D-Boss, Gezeora, 12 Hours and Rich Dad bread range"
            sizes="(min-width: 1240px) 1240px, 100vw"
            className="h-auto w-full"
          />
          <div className="absolute bottom-4 left-4 rounded-2xl border border-white/70 bg-white/85 px-4 py-2 backdrop-blur">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-wine">
              The full range
            </p>
            <p className="text-xs text-charcoal/55">Baked fresh every day</p>
          </div>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
        >
          {brands.map((brand, index) => (
            <motion.div key={brand.id} variants={fadeUp} className="h-full">
              <Link
                to={bakeryHref(`/shop?brand=${brand.id}`)}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-charcoal/10 bg-white shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-lifted motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-white">
                  {brand.image ? (
                    <SmartImage
                      imageKey={brand.image}
                      alt={brand.alt}
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                      className="h-full w-full object-contain p-5 transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  ) : (
                    <span className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                      <span
                        className="grid size-16 place-items-center rounded-2xl font-display text-2xl font-bold text-white"
                        style={{ backgroundColor: brand.accent }}
                      >
                        {brand.name.charAt(0)}
                      </span>
                      <span className="mt-4 text-xs text-charcoal/45">Brand photos unavailable</span>
                    </span>
                  )}
                  <span className="absolute left-4 top-4 text-[10px] font-bold uppercase tracking-[0.2em] text-charcoal/30">
                    0{index + 1}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2">
                    <span
                      className="size-2 rounded-full"
                      style={{ backgroundColor: brand.accent }}
                      aria-hidden
                    />
                    <h3 className="font-display text-lg font-semibold tracking-tight text-charcoal">
                      {brand.name}
                    </h3>
                  </div>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-wine">
                    {brand.tagline}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/55">
                    {brand.description}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-wine">
                    Shop {brand.name}
                    <ArrowUpRight className="size-4" aria-hidden />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

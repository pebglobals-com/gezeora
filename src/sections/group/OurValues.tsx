import { motion } from 'framer-motion'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { values } from '@/data/group'
import { fadeUp, stagger, viewportOnce } from '@/lib/motion'
import { cn } from '@/lib/utils'

export function OurValues() {
  return (
    <section
      id="values"
      aria-labelledby="values-heading"
      className="scroll-mt-24 bg-ivory py-10 sm:py-12 md:py-10"
    >
      <div className="container-x">
        <h2 id="values-heading" className="sr-only md:hidden">
          Our Values
        </h2>

        <div className="mb-6 hidden md:block">
          <SectionHeading tone="heritage" eyebrow="Our Values" title="Our Values" />
        </div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="grid aspect-[9/16] min-h-fit grid-cols-1 gap-3 md:aspect-auto md:min-h-0 md:auto-rows-fr md:grid-cols-6 lg:grid-cols-5 lg:gap-4"
        >
          {values.map((value, index) => (
            <motion.article
              key={value.title}
              variants={fadeUp}
              className={cn(
                'flex h-full flex-col rounded-[1.5rem] border border-gold/20 bg-wine-900 p-5 text-ivory shadow-[0_18px_40px_-24px_rgba(59,10,22,0.45)] lg:p-4 xl:p-5',
                'md:col-span-2 lg:col-span-1',
                index === 3 && 'md:col-start-2 lg:col-start-auto',
                index === 4 && 'md:col-start-4 lg:col-start-auto',
              )}
            >
              <span
                aria-hidden
                className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-none tracking-[-0.04em] text-gold-light/80"
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold leading-tight tracking-tight text-ivory md:mt-3 md:text-lg xl:text-xl">
                {value.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ivory/80 md:mt-2 lg:text-xs xl:mt-3 xl:text-sm">
                {value.meaning}
              </p>

              <div className="mt-auto pt-6 md:mt-0 md:pt-4 lg:pt-3 xl:pt-4">
                <p className="text-[10px] font-semibold uppercase leading-snug tracking-[0.16em] text-gold-light">
                  What this means for our customers
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ivory md:mt-2 lg:text-xs xl:text-sm">
                  {value.forCustomers}
                </p>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

import { motion } from 'framer-motion'
import { values } from '@/data/group'
import { fadeUp, stagger, viewportOnce } from '@/lib/motion'

export function OurValues() {
  return (
    <section
      id="values"
      aria-labelledby="values-heading"
      className="scroll-mt-24 bg-ivory py-10 sm:py-12 lg:py-14"
    >
      <div className="container-x">
        <h2 id="values-heading" className="sr-only">
          Our Values
        </h2>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="grid aspect-[9/16] min-h-fit grid-cols-1 gap-3 md:aspect-[16/9] md:grid-cols-5 lg:gap-4"
        >
          {values.map((value, index) => (
            <motion.article
              key={value.title}
              variants={fadeUp}
              className="flex h-full flex-col rounded-[1.5rem] border border-gold/20 bg-wine-900 p-5 text-ivory shadow-[0_18px_40px_-24px_rgba(59,10,22,0.45)] md:rounded-[1.25rem] md:p-3 lg:rounded-[1.5rem] lg:p-5 xl:p-6"
            >
              <span
                aria-hidden
                className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-none tracking-[-0.04em] text-gold-light/80"
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold leading-tight tracking-tight text-ivory md:mt-3 md:text-lg lg:mt-4 lg:text-2xl">
                {value.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ivory/80 md:mt-2 md:text-xs lg:mt-3 lg:text-sm">
                {value.meaning}
              </p>

              <div className="mt-auto pt-6 md:pt-3 lg:pt-6">
                <p className="text-[10px] font-semibold uppercase leading-snug tracking-[0.16em] text-gold-light md:text-[9px] md:tracking-[0.12em] lg:text-[10px] lg:tracking-[0.16em]">
                  What this means for our customers
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ivory md:mt-1.5 md:text-xs lg:mt-2 lg:text-sm">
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

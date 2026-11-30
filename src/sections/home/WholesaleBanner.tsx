import { motion } from 'framer-motion'
import { ArrowUpRight, Check, Phone } from 'lucide-react'
import { ButtonAnchor } from '@/components/ui/Button'
import { SmartImage } from '@/components/ui/SmartImage'
import { bakery, bakeryWaLink } from '@/data/bakery'
import { formatPhone, telHref } from '@/data/businesses'
import { viewportOnce } from '@/lib/motion'

const points = [
  'Bread and biscuit ranges',
  'Retail and trade quantities',
  'Pack options for your business',
]

export function WholesaleBanner() {
  const quoteHref = bakeryWaLink('I would like a wholesale quote.')
  const phoneHref = telHref(bakery)
  const phone = formatPhone(bakery.contact.phone)
  return (
    <section className="section-y bg-mist">
      <div className="container-x">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-[2.5rem] bg-royal-900 text-white shadow-lifted"
        >
          <div aria-hidden className="absolute inset-0">
            <SmartImage
              imageKey="production/flow-wrapping-packaging-machine"
              alt=""
              sizes="(min-width: 1240px) 1240px, 100vw"
              className="h-full w-full object-cover opacity-20"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-royal-950/95 via-royal-900/80 to-royal-900/40" />
          </div>

          <div className="relative grid gap-8 p-8 sm:p-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:p-16">
            <div>
              <p className="eyebrow eyebrow-light">Wholesale &amp; bulk orders</p>
              <h2 className="mt-3 font-display text-[clamp(1.8rem,3.4vw,2.8rem)] font-semibold leading-tight tracking-[-0.02em]">
                Buying for a shop, hotel or event?
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-white/60">
                Ask us about bulk quantities, pack options and trade pricing for our
                breads and biscuits.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                {quoteHref && (
                  <ButtonAnchor
                    href={quoteHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="white"
                    size="lg"
                  >
                    Request a quote
                    <ArrowUpRight className="size-4" aria-hidden />
                  </ButtonAnchor>
                )}
                {phoneHref && phone && (
                  <ButtonAnchor href={phoneHref} variant="outlineLight" size="lg">
                    <Phone className="size-4" aria-hidden />
                    Call {phone}
                  </ButtonAnchor>
                )}
              </div>
            </div>

            <div className="hidden rounded-3xl border border-white/15 bg-white/[0.06] p-6 backdrop-blur lg:block">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/45">
                What we can help with
              </p>
              <ul className="mt-4 space-y-3">
                {points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm text-white/75">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-aqua/15 text-aqua">
                      <Check className="size-3" aria-hidden />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

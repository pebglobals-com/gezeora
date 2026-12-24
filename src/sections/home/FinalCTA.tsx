import { motion } from 'framer-motion'
import { ArrowRight, MessageCircle } from 'lucide-react'
import { ButtonLink, buttonStyles } from '@/components/ui/Button'
import { bakery, bakeryHref } from '@/data/bakery'
import { businessDisplayName } from '@/data/businesses'
import { WhatsAppRegionButton } from '@/components/whatsapp/WhatsAppRegionButton'
import { viewportOnce } from '@/lib/motion'

export function FinalCTA() {
  const orderMessage = `Hello ${businessDisplayName(bakery)}, I would like to place an order.`
  return (
    <section className="section-y bg-ivory">
      <div className="container-x">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-[2.5rem] bg-wine-900 px-6 py-14 text-center text-white shadow-lifted sm:px-12 lg:py-20"
        >
          <div aria-hidden className="absolute inset-0 bg-grid-soft opacity-50" />
          <div
            aria-hidden
            className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-gold/20 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-32 -right-16 size-80 rounded-full bg-sun/10 blur-3xl"
          />

          <div className="relative mx-auto max-w-2xl">
            <p className="eyebrow-gold-light">Fresh bread, baked every day</p>
            <h2 className="mt-3 font-display text-[clamp(2rem,4.2vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.03em]">
              Fresh bread is a message away.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/70 sm:text-lg">
              Browse the range or send us a WhatsApp message — we will help you choose
              the right products and quantities.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink to={bakeryHref('/shop')} variant="ivory" size="lg">
                Browse products
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <WhatsAppRegionButton
                business={bakery}
                message={orderMessage}
                className={buttonStyles('outlineLight', 'lg')}
              >
                <MessageCircle className="size-4" aria-hidden />
                Order on WhatsApp
              </WhatsAppRegionButton>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

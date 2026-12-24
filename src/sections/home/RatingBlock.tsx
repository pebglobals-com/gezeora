import { motion } from 'framer-motion'
import { ArrowRight, MessageCircle } from 'lucide-react'
import { ButtonLink, buttonStyles } from '@/components/ui/Button'
import { WhatsAppRegionButton } from '@/components/whatsapp/WhatsAppRegionButton'
import { RatingStars } from '@/components/ui/RatingStars'
import { bakery, bakeryHref } from '@/data/bakery'
import { businessDisplayName } from '@/data/businesses'
import { site } from '@/data/site'
import { viewportOnce } from '@/lib/motion'

export function RatingBlock() {
  const waMessage = `Hello ${businessDisplayName(bakery)}, I would like to share feedback about my order.`
  return (
    <section className="section-y bg-ivory">
      <div className="container-x">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-[2.5rem] border border-charcoal/10 bg-gradient-to-br from-cream/60 via-white to-white p-8 shadow-soft sm:p-12 lg:p-16"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full border border-gold/30"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -right-12 -top-12 size-40 rounded-full border border-gold/30"
          />

          <div className="relative grid gap-10 lg:grid-cols-[auto_1fr_auto] lg:items-center">
            <div className="text-center lg:text-left">
              <p className="font-display text-7xl font-semibold leading-none tracking-tight text-charcoal">
                {site.rating}
                <span className="text-2xl text-charcoal/40">/5</span>
              </p>
              <RatingStars
                rating={site.rating}
                starClassName="size-5"
                className="mt-3 justify-center lg:justify-start"
              />
              <p className="mt-2 text-sm text-charcoal/50">
                Based on {site.reviewCount} public reviews
              </p>
            </div>

            <div className="max-w-xl">
              <p className="eyebrow-gold">Customer rating</p>
              <h2 className="mt-3 font-display text-[clamp(1.7rem,3vw,2.5rem)] font-semibold leading-tight tracking-[-0.02em] text-charcoal">
                A 4.1 rating — and a team that keeps earning it.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-charcoal/60">
                We are grateful to every customer who took the time to review us. Your
                feedback helps us keep improving what we bake and how we serve.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <WhatsAppRegionButton
                business={bakery}
                message={waMessage}
                className={buttonStyles('wine', 'md')}
              >
                <MessageCircle className="size-4" aria-hidden />
                Share your feedback
              </WhatsAppRegionButton>
              <ButtonLink to={bakeryHref('/contact')} variant="ivory">
                Visit the bakery
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

import { motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, MessageCircle, Phone } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { ButtonLink, buttonStyles } from '@/components/ui/Button'
import { WhatsAppRegionButton } from '@/components/whatsapp/WhatsAppRegionButton'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { bakery, bakeryHref, lastBakeryReference } from '@/data/bakery'
import { businessDisplayName, businessShortDisplayName } from '@/data/businesses'
import { formatPhone, telHref } from '@/data/businesses'
import { useSeo } from '@/hooks/useSeo'
import { easeOut } from '@/lib/motion'

export default function OrderConfirmation() {
  useSeo({
    title: `Order reference · ${businessDisplayName(bakery)}`,
    description: `Your ${businessDisplayName(bakery)} order reference and next steps.`,
  })

  const location = useLocation()
  const state = location.state as { reference?: string; paid?: boolean; card?: boolean } | null
  const reference = state?.reference ?? lastBakeryReference()
  const waMessage = `Hello ${businessDisplayName(bakery)}, I am sending my order now.`
  const phoneHref = telHref(bakery)
  const phone = formatPhone(bakery.contact.phone)
  const paid = state?.paid === true
  const cardPending = state?.card === true && !paid

  return (
    <section className="section-y bg-ivory">
      <div className="container-x">
        <Breadcrumbs
          omitHome
          items={[
            { label: businessShortDisplayName(bakery), to: bakeryHref() },
            { label: 'Order confirmation' },
          ]}
        />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: easeOut }}
          className="mx-auto mt-10 max-w-2xl rounded-[2rem] border border-accent/15 bg-white p-8 text-center shadow-card sm:p-12"
        >
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-accent/10 text-accent">
            <CheckCircle2 className="size-8" aria-hidden />
          </span>
          <h1 className="mt-6 font-display text-[clamp(1.8rem,3.5vw,2.6rem)] font-semibold tracking-[-0.03em] text-charcoal">
            {paid
              ? 'Your order has been received.'
              : cardPending
                ? 'We have your order.'
                : 'Your order message is ready.'}
          </h1>
          <p className="mx-auto mt-3 max-w-lg leading-relaxed text-charcoal/60">
            {paid
              ? 'Your card payment was verified. Our team will contact you to confirm availability, pack sizes and delivery or collection.'
              : cardPending
                ? 'We received your order, but the card payment could not be confirmed automatically. Our team will contact you before anything is prepared.'
                : 'We opened WhatsApp with your details. Please send the message there to complete your order — our team will confirm availability, pack sizes and pricing.'}
          </p>

          {reference && (
            <div className="mx-auto mt-8 max-w-sm rounded-2xl border border-charcoal/10 bg-cream/60 p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-charcoal/45">
                Your reference
              </p>
              <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-accent">
                {reference}
              </p>
              <p className="mt-2 text-xs text-charcoal/50">
                {paid || cardPending
                  ? 'Our team will use this reference when they contact you.'
                  : 'Quote this reference when you send your WhatsApp message.'}
              </p>
            </div>
          )}

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <WhatsAppRegionButton
              business={bakery}
              message={waMessage}
              className={buttonStyles('wine', 'lg')}
            >
              <MessageCircle className="size-4" aria-hidden />
              Open WhatsApp
            </WhatsAppRegionButton>
            <ButtonLink to={bakeryHref('/shop')} variant="ivory" size="lg">
              Continue shopping
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          </div>

          {phoneHref && phone && (
            <p className="mt-6 text-xs text-charcoal/50">
              Need help? Call{' '}
              <a href={phoneHref} className="font-semibold text-accent hover:underline">
                <Phone className="mr-1 inline size-3.5" aria-hidden />
                {phone}
              </a>
            </p>
          )}
          <Link
            to={bakeryHref('/cart')}
            className="mt-4 inline-block text-sm font-semibold text-accent hover:underline"
          >
            Back to cart
          </Link>
        </motion.div>
      </div>
    </section>
  )
}

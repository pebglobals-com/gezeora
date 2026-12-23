import { motion } from 'framer-motion'
import {
  ListChecks,
  MapPin,
  MessageCircle,
  Phone,
  ShoppingBag,
  type LucideIcon,
} from 'lucide-react'
import { ButtonAnchor } from '@/components/ui/Button'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { bakery, bakeryWaLink } from '@/data/bakery'
import { formatPhone, telHref } from '@/data/businesses'
import { fadeUp, stagger, viewportOnce } from '@/lib/motion'

const steps: { title: string; body: string; icon: LucideIcon }[] = [
  {
    title: 'Browse the range',
    body: 'Explore our breads, or ask us for the current product list.',
    icon: ShoppingBag,
  },
  {
    title: 'Choose your quantities',
    body: 'Tell us what you need — from a single loaf to a bulk order.',
    icon: ListChecks,
  },
  {
    title: 'Send your order',
    body: 'Message us on WhatsApp or call. We will confirm availability, pack sizes and pricing.',
    icon: MessageCircle,
  },
  {
    title: 'Collect in Warri',
    body: 'Pick up at our bakery on Gbiaye Street, off Marine Gate, Warri.',
    icon: MapPin,
  },
]

export function HowOrdering() {
  const orderHref = bakeryWaLink('I would like to start an order.')
  const phoneHref = telHref(bakery)
  const phone = formatPhone(bakery.contact.phone)
  return (
    <section className="section-y bg-white">
      <div className="container-x">
        <SectionHeading tone="heritage"
          eyebrow="How to order"
          title={
            <>
              From our ovens to your table,{' '}
              <span className="text-wine">in four simple steps.</span>
            </>
          }
          description="No complicated checkout — just a straightforward conversation with our team."
        />

        <motion.ol
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <motion.li
                key={step.title}
                variants={fadeUp}
                className="relative rounded-3xl border border-charcoal/10 bg-cream/50 p-6 transition-colors duration-300 hover:bg-white hover:shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-2xl bg-wine/[0.07] text-wine">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="font-display text-3xl font-semibold text-charcoal/10">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-charcoal">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/55">{step.body}</p>
              </motion.li>
            )
          })}
        </motion.ol>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {orderHref && (
            <ButtonAnchor
              href={orderHref}
              target="_blank"
              rel="noopener noreferrer"
              variant="wine"
              size="lg"
            >
              <MessageCircle className="size-4" aria-hidden />
              Start an order on WhatsApp
            </ButtonAnchor>
          )}
          {phoneHref && phone && (
            <a
              href={phoneHref}
              className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-charcoal/60 transition-colors hover:text-charcoal"
            >
              <Phone className="size-4 text-gold-dark" aria-hidden />
              Or call {phone}
            </a>
          )}
        </div>
      </div>
    </section>
  )
}

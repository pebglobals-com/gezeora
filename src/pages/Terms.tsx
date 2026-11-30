import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { PageHero } from '@/components/ui/PageHero'
import { Reveal } from '@/components/ui/Reveal'
import { group } from '@/data/group'
import { useSeo } from '@/hooks/useSeo'

const sections: { title: string; body: ReactNode }[] = [
  {
    title: 'Using this website',
    body: 'You may browse this website, contact us, request a quote and place an order. Please give accurate contact and delivery details so we can respond and fulfil your request.',
  },
  {
    title: 'Products and prices',
    body: 'Products without a confirmed price are shown as "Price on request". Those items are enquiries only and cannot be paid for by card until a price has been confirmed with you.',
  },
  {
    title: 'Orders and delivery',
    body: 'Bakery delivery slots are same-day or next-day only, within 8:00 AM to 6:00 PM. Availability is confirmed when we receive your order. Collection and delivery arrangements for other businesses are agreed with you.',
  },
  {
    title: 'Payments',
    body: 'Card payments are processed by Paystack using your public payment key on our site. Card details are sent to Paystack and never stored on our server. Pay on delivery and bank transfer remain available where shown.',
  },
  {
    title: 'Quotes',
    body: 'A quote request is an invitation to treat, not a contract. Prices and availability are confirmed by us before you pay or collect.',
  },
  {
    title: 'Your information',
    body: 'The information you send is handled as described in our privacy policy, in line with the Nigeria Data Protection Act.',
  },
  {
    title: 'Contact',
    body: (
      <>
        Questions about these terms can be sent through our{' '}
        <Link to="/contact" className="font-semibold text-accent hover:underline">contact page</Link>.
      </>
    ),
  },
]

export default function Terms() {
  useSeo({
    title: `Terms and conditions · ${group.name}`,
    description: `Terms for using ${group.name}'s website, ordering, quoting and payment.`,
  })

  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Terms and conditions"
        description="The basic terms that apply when you use this website, make an enquiry or place an order."
        crumbs={[{ label: 'Terms and conditions' }]}
      />
      <section className="section-y bg-white">
        <div className="container-x max-w-3xl">
          {sections.map((section, index) => (
            <Reveal key={section.title} delay={index * 0.03}>
              <article className="border-b border-ink/[0.07] py-7 first:pt-0">
                <h2 className="font-display text-xl font-semibold tracking-tight text-ink">
                  {section.title}
                </h2>
                <p className="mt-3 leading-relaxed text-ink/65">{section.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  )
}

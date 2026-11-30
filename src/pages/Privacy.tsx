import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { PageHero } from '@/components/ui/PageHero'
import { Reveal } from '@/components/ui/Reveal'
import { group } from '@/data/group'
import { useSeo } from '@/hooks/useSeo'

const sections: { title: string; body: ReactNode }[] = [
  {
    title: 'What this policy covers',
    body: 'This policy explains what personal information Gezeora Commercial Enterprises Nigeria ("Gezeora", "we") collects when you use this website, place an order, request a quote or contact us.',
  },
  {
    title: 'Information we collect',
    body: 'We collect the details you choose to give us: your name, phone number, email address, delivery or collection location, business name, and the contents of your order, quote request or message. We also collect the technical information needed to deliver the website and protect it from abuse.',
  },
  {
    title: 'How we use your information',
    body: 'We use your information to answer enquiries, prepare quotes, process orders, arrange delivery or collection, and get in touch with you about the request you made. We do not use your details for anything you have not asked us to do.',
  },
  {
    title: 'Payments',
    body: 'When you choose to pay by card, payment is handled by Paystack. Card details are entered on Paystack and never touch our server. Bank transfer and pay-on-delivery options do not require card details on this site.',
  },
  {
    title: 'Messages and third parties',
    body: 'If you contact us on WhatsApp, your message is handled by WhatsApp. If you ask for directions or view our map, the map is provided by Google. These services have their own privacy terms.',
  },
  {
    title: 'Your rights',
    body: 'Under the Nigeria Data Protection Act, you may ask us what personal data we hold about you, ask us to correct it, or ask us to stop using it for a particular purpose. Contact us using the details below.',
  },
  {
    title: 'Contact',
    body: (
      <>
        For privacy questions, use the <Link to="/contact" className="font-semibold text-accent hover:underline">contact page</Link>.
      </>
    ),
  },
]

export default function Privacy() {
  useSeo({
    title: `Privacy policy · ${group.name}`,
    description: `How ${group.name} handles the personal information you share when you enquire, order or contact us.`,
  })

  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Privacy policy"
        description="Plain-language information about the personal data this website collects and how we use it."
        crumbs={[{ label: 'Privacy policy' }]}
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
          <p className="mt-8 text-xs leading-relaxed text-ink/45">
            This policy describes how this website works today. If it changes, this page will be
            updated.
          </p>
        </div>
      </section>
    </>
  )
}

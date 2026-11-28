import { Clock3, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { PageHero } from '@/components/ui/PageHero'
import { Reveal } from '@/components/ui/Reveal'
import { group, mapsDirectionsUrl, mapsEmbedUrl, waLink } from '@/data/group'
import { useSeo } from '@/hooks/useSeo'

export default function Contact() {
  useSeo({
    title: `Contact us · ${group.name}`,
    description:
      'Contact Gezeora Commercial Enterprises Nigeria in Warri, Delta State. Call or WhatsApp +234 813 809 1240. Open Monday to Sunday, 8AM to 6PM.',
  })

  return (
    <>
      <PageHero
        eyebrow="Contact Gezeora"
        title="We'd love to hear from you."
        description="Reach the group for general enquiries, or use the form below and we will direct your message to the right business."
        crumbs={[{ label: 'Contact' }]}
      />

      <section className="section-y bg-white">
        <div className="container-x grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <Reveal>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
              Group contact details
            </h2>
            <div className="mt-6 space-y-3">
              <div className="flex gap-4 rounded-2xl border border-ink/5 bg-mist/60 p-5">
                <MapPin className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink/45">
                    Address
                  </p>
                  <address className="mt-1 not-italic leading-relaxed text-ink/75">
                    {group.contact.addressLines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </address>
                  <a
                    href={mapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-sm font-semibold text-accent hover:underline"
                  >
                    Get directions
                  </a>
                </div>
              </div>

              <div className="flex gap-4 rounded-2xl border border-ink/5 bg-mist/60 p-5">
                <Phone className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink/45">
                    Phone
                  </p>
                  <a
                    href={group.contact.phoneHref}
                    className="mt-1 inline-block font-semibold text-ink hover:text-accent"
                  >
                    {group.contact.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex gap-4 rounded-2xl border border-ink/5 bg-mist/60 p-5">
                <MessageCircle className="mt-0.5 size-5 shrink-0 text-[#25D366]" aria-hidden />
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink/45">
                    WhatsApp
                  </p>
                  <a
                    href={waLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block font-semibold text-ink hover:text-accent"
                  >
                    Chat with us
                  </a>
                </div>
              </div>

              <div className="flex gap-4 rounded-2xl border border-ink/5 bg-mist/60 p-5">
                <Clock3 className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink/45">
                    Opening hours
                  </p>
                  <p className="mt-1 font-semibold text-ink">{group.contact.hours}</p>
                </div>
              </div>

              <p className="flex items-start gap-2 px-2 text-xs leading-relaxed text-ink/45">
                <Mail className="mt-0.5 size-4 shrink-0" aria-hidden />
                A group email address has not been published. Please use the phone number, WhatsApp
                or the enquiry form.
              </p>
            </div>

            <div className="mt-6 overflow-hidden rounded-2xl border border-ink/5">
              <iframe
                src={mapsEmbedUrl}
                title="Map showing the Gezeora address in Warri"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-72 w-full border-0 grayscale-[0.2]"
              />
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="sticky top-6">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
                Send an enquiry
              </h2>
              <p className="mt-2 text-sm text-ink/55">
                If the contact form is unavailable, WhatsApp is always open.
              </p>
              <div className="mt-5">
                <EnquiryForm />
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}

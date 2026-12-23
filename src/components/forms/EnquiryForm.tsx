import { useCallback, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { TurnstileWidget } from '@/components/ui/TurnstileWidget'
import { businesses, getBusiness } from '@/data/businesses'
import { submitContact, type ContactPayload } from '@/lib/contact'
import { easeOut } from '@/lib/motion'

type Field = keyof ContactPayload
type Errors = Partial<Record<Field, string>>

const inputBase =
  'mt-1.5 h-12 w-full rounded-xl border border-ink/10 bg-white px-4 text-sm text-ink outline-none transition-colors placeholder:text-ink/35 focus:ring-2'

export function EnquiryForm({
  compact = false,
  businessSlug,
  general = false,
  tone = 'default',
}: {
  compact?: boolean
  businessSlug?: string
  /** General group enquiry: sends no business slug (Phase 3). */
  general?: boolean
  tone?: 'default' | 'heritage'
}) {
  const heritage = tone === 'heritage'
  const inputClass = `${inputBase} ${
    heritage ? 'focus:border-wine focus:ring-wine/15' : 'focus:border-accent focus:ring-accent/15'
  }`
  const requiredClass = heritage ? 'text-gold-dark' : 'text-flame'
  const preset = businessSlug ? getBusiness(businessSlug) : undefined
  const empty: ContactPayload = {
    name: '',
    phone: '',
    email: '',
    business: preset?.name ?? (general ? 'Gezeora Group' : ''),
    businessSlug: preset?.slug ?? '',
    message: '',
  }
  const [values, setValues] = useState<ContactPayload>(empty)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [result, setResult] = useState('')
  const [fallbackUrl, setFallbackUrl] = useState('')
  const [turnstileToken, setTurnstileToken] = useState<string | undefined>(undefined)
  const [website, setWebsite] = useState('')
  const onToken = useCallback((value: string | null) => setTurnstileToken(value ?? undefined), [])

  const set = (field: Field, value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const validate = () => {
    const next: Errors = {}
    if (!values.name.trim()) next.name = 'Please enter your name.'
    if (!values.phone.trim()) next.phone = 'Please enter a phone number.'
    else if (!/^[+\d][\d\s-]{6,}$/.test(values.phone.trim()))
      next.phone = 'Enter a valid phone number.'
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
      next.email = 'Enter a valid email address.'
    if (!values.message.trim()) next.message = 'Please tell us what you need.'
    if (!general && !values.businessSlug) next.businessSlug = 'Please choose a business.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!validate()) return
    setStatus('sending')
    try {
      const outcome = await submitContact({
        ...values,
        // General group enquiries send no slug at all (host-enforced server-side).
        businessSlug: values.businessSlug || undefined,
        cfTurnstile: turnstileToken,
        company_website: website,
      })
      if (outcome.status === 'whatsapp') {
        setFallbackUrl(outcome.url)
        window.open(outcome.url, '_blank', 'noopener,noreferrer')
        setResult('Your enquiry is ready in WhatsApp. Please send the message to complete it.')
      } else if (outcome.status === 'error') {
        setResult('We could not send your enquiry right now. Please try again.')
      } else {
        setResult('Thank you. We have received your enquiry and will be in touch.')
      }
      setStatus('done')
      setValues(empty)
    } catch {
      setStatus('error')
      setResult('We could not send your enquiry right now.')
    }
  }

  return (
    <div className={compact ? '' : 'rounded-[2rem] border border-ink/5 bg-white p-6 shadow-card sm:p-8'}>
      <AnimatePresence mode="wait">
        {(status === 'done' || status === 'error') && (
          <motion.div
            key="form-result"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: easeOut }}
            className={`rounded-2xl border p-6 ${
              heritage ? 'border-gold/30 bg-ivory' : 'border-accent/15 bg-accent/[0.04]'
            }`}
            role="status"
          >
            <span
              className={`grid size-11 place-items-center rounded-full ${
                heritage ? 'bg-gold/15 text-gold-dark' : 'bg-accent/10 text-accent'
              }`}
            >
              {status === 'done' ? (
                <CheckCircle2 className="size-5" aria-hidden />
              ) : (
                <MessageCircle className="size-5" aria-hidden />
              )}
            </span>
            <p className="mt-4 font-display text-lg font-semibold text-ink">{result}</p>
            {fallbackUrl && (
              <a
                href={fallbackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-3 inline-flex items-center gap-2 text-sm font-semibold hover:underline ${
                  heritage ? 'text-wine' : 'text-accent'
                }`}
              >
                Chat with us on WhatsApp
                <ArrowRight className="size-4" aria-hidden />
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                setStatus('idle')
                setResult('')
                setFallbackUrl('')
              }}
              className="mt-5 block text-sm font-semibold text-ink/60 hover:text-ink"
            >
              Send another enquiry
            </button>
          </motion.div>
        )}

        {status !== 'done' && status !== 'error' && (
          <motion.form
            key="enquiry-form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onSubmit={onSubmit}
            noValidate
            className="grid gap-4 sm:grid-cols-2"
          >
            <div>
              <label htmlFor="enquiry-name" className="text-xs font-semibold text-ink/70">
                Full name <span className={requiredClass}>*</span>
              </label>
              <input
                id="enquiry-name"
                value={values.name}
                onChange={(event) => set('name', event.target.value)}
                autoComplete="name"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'enquiry-name-error' : undefined}
                className={inputClass}
                placeholder="Your name"
              />
              {errors.name && (
                <p id="enquiry-name-error" className="mt-1 text-xs text-flame">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="enquiry-phone" className="text-xs font-semibold text-ink/70">
                Phone / WhatsApp <span className={requiredClass}>*</span>
              </label>
              <input
                id="enquiry-phone"
                type="tel"
                value={values.phone}
                onChange={(event) => set('phone', event.target.value)}
                autoComplete="tel"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? 'enquiry-phone-error' : undefined}
                className={inputClass}
                placeholder="+234 ..."
              />
              {errors.phone && (
                <p id="enquiry-phone-error" className="mt-1 text-xs text-flame">
                  {errors.phone}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="enquiry-email" className="text-xs font-semibold text-ink/70">
                Email address
              </label>
              <input
                id="enquiry-email"
                type="email"
                value={values.email}
                onChange={(event) => set('email', event.target.value)}
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'enquiry-email-error' : undefined}
                className={inputClass}
                placeholder="you@example.com"
              />
              {errors.email && (
                <p id="enquiry-email-error" className="mt-1 text-xs text-flame">
                  {errors.email}
                </p>
              )}
            </div>

            {!preset && !general && (
              <div>
                <label htmlFor="enquiry-business" className="text-xs font-semibold text-ink/70">
                  Which business? <span className={requiredClass}>*</span>
                </label>
                <select
                  id="enquiry-business"
                  value={values.businessSlug}
                  onChange={(event) => {
                    const selected = getBusiness(event.target.value)
                    setValues((current) => ({
                      ...current,
                      businessSlug: event.target.value,
                      business: selected?.name ?? '',
                    }))
                    setErrors((current) => ({ ...current, businessSlug: undefined }))
                  }}
                  aria-invalid={Boolean(errors.businessSlug)}
                  aria-describedby={errors.businessSlug ? 'enquiry-business-error' : undefined}
                  className={`${inputClass} pr-3`}
                >
                  <option value="">Select a business</option>
                  {businesses.map((business) => (
                    <option key={business.slug} value={business.slug}>
                      {business.name}
                    </option>
                  ))}
                </select>
                {errors.businessSlug && (
                  <p id="enquiry-business-error" className="mt-1 text-xs text-flame">
                    {errors.businessSlug}
                  </p>
                )}
              </div>
            )}

            <div className="sm:col-span-2">
              <label htmlFor="enquiry-message" className="text-xs font-semibold text-ink/70">
                Your message <span className={requiredClass}>*</span>
              </label>
              <textarea
                id="enquiry-message"
                value={values.message}
                onChange={(event) => set('message', event.target.value)}
                rows={4}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'enquiry-message-error' : undefined}
                className={`mt-1.5 w-full rounded-xl border border-ink/10 bg-white px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink/35 focus:ring-2 ${
                  heritage
                    ? 'focus:border-wine focus:ring-wine/15'
                    : 'focus:border-accent focus:ring-accent/15'
                }`}
                placeholder="Tell us what you need"
              />
              {errors.message && (
                <p id="enquiry-message-error" className="mt-1 text-xs text-flame">
                  {errors.message}
                </p>
              )}
            </div>

            <div aria-hidden className="absolute -left-[9999px] top-0">
              <label htmlFor="enquiry-website">Website</label>
              <input
                id="enquiry-website"
                name="company_website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
              />
            </div>

            <div className="sm:col-span-2">
              <TurnstileWidget onToken={onToken} />
              <Button
                type="submit"
                variant={heritage ? 'wine' : 'primary'}
                size="lg"
                disabled={status === 'sending'}
                className="mt-4 w-full sm:w-auto"
              >
                {status === 'sending' ? 'Sending...' : 'Send enquiry'}
                {status !== 'sending' && <ArrowRight className="size-4" aria-hidden />}
              </Button>
              <p className="mt-3 text-xs leading-relaxed text-ink/50">
                We never ask for card details in this form.
              </p>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}

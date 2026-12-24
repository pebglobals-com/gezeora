import { useCallback, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Trash2 } from 'lucide-react'
import { RegionDialog } from '@/components/checkout/RegionDialog'
import { Button, ButtonAnchor } from '@/components/ui/Button'
import { QuantityStepper } from '@/components/ui/QuantityStepper'
import { TurnstileWidget } from '@/components/ui/TurnstileWidget'
import { regionsForBusiness, waHrefFor, type Business } from '@/data/businesses'
import type { OrderRegion } from '@/data/regions'
import { riceProducts } from '@/data/rice-products'
import { lastRiceReference, nextRiceReference, riceWaLink } from '@/data/rice'
import { riceQuoteMessage, submitRiceQuote, type QuoteResult } from '@/lib/orders'
import { easeOut } from '@/lib/motion'
import { useRiceQuoteStore } from '@/store/quote'
import { cn } from '@/lib/utils'

const steps = ['Requirements', 'Fulfilment', 'Your details']

const fieldClass =
  'mt-1.5 h-12 w-full rounded-xl border border-charcoal/15 bg-white px-4 text-sm text-charcoal outline-none transition-colors placeholder:text-charcoal/35 focus:border-accent focus:ring-2 focus:ring-accent/15'

interface FormState {
  businessName: string
  requirements: string
  method: 'delivery' | 'collection'
  deliveryLocation: string
  notes: string
  contactName: string
  phone: string
  email: string
}

const emptyForm: FormState = {
  businessName: '',
  requirements: '',
  method: 'collection',
  deliveryLocation: '',
  notes: '',
  contactName: '',
  phone: '',
  email: '',
}

export function QuoteForm({ business }: { business: Business }) {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [showRegionDialog, setShowRegionDialog] = useState(false)
  const [selectedRegion, setSelectedRegion] = useState<OrderRegion | null>(null)
  const [waSendUrl, setWaSendUrl] = useState<string | null>(null)
  const [result, setResult] = useState<QuoteResult | null>(null)
  const [turnstileToken, setTurnstileToken] = useState<string | undefined>(undefined)
  const [website, setWebsite] = useState('')
  const onToken = useCallback((value: string | null) => setTurnstileToken(value ?? undefined), [])
  const lines = useRiceQuoteStore((state) => state.lines)
  const setQuantity = useRiceQuoteStore((state) => state.setQuantity)
  const remove = useRiceQuoteStore((state) => state.remove)
  const clear = useRiceQuoteStore((state) => state.clear)

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const validateStep = (current: number) => {
    const next: Partial<Record<keyof FormState, string>> = {}
    if (current === 0) {
      if (!form.businessName.trim()) next.businessName = 'Please enter your business name.'
      if (lines.length === 0 && !form.requirements.trim())
        next.requirements = 'Choose products or describe what you need.'
    }
    if (current === 1 && form.method === 'delivery' && !form.deliveryLocation.trim())
      next.deliveryLocation = 'Please enter the delivery location.'
    if (current === 2) {
      if (form.contactName.trim().length < 2) next.contactName = 'Please enter your name.'
      const digits = form.phone.replace(/\D/g, '')
      if (digits.length < 10 || digits.length > 15) next.phone = 'Please enter a valid phone number.'
      if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
        next.email = 'Please enter a valid email address.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const advance = () => {
    if (step === 1 && !selectedRegion) return
    if (validateStep(step)) setStep((value) => Math.min(2, value + 1) as 0 | 1 | 2)
  }

  const selectedBranch = selectedRegion
    ? regionsForBusiness(business).find((entry) => entry.slug === selectedRegion.id)?.branch
    : undefined

  const back = () => setStep((value) => Math.max(0, value - 1) as 0 | 1 | 2)

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!validateStep(2)) return
    setShowRegionDialog(true)
  }

  const finalSubmit = async (region: OrderRegion) => {
    setShowRegionDialog(false)
    setSelectedRegion(region)
    setStatus('sending')
    try {
      const outcome = await submitRiceQuote(business, {
        ...form,
        lines,
        region: region.label,
        cfTurnstile: turnstileToken,
        company_website: website,
      })
      setResult(outcome)
      setStatus('done')
      const message = riceQuoteMessage(
        business,
        { ...form, lines },
        outcome.reference,
        region.label,
      )
      const branch = regionsForBusiness(business).find(
        (entry) => entry.slug === region.id,
      )?.branch
      const href = branch
        ? waHrefFor(branch.whatsapp, message)
        : waHrefFor(business.contact.whatsapp, message)
      setWaSendUrl(href)
      if (href) window.open(href, '_blank', 'noopener,noreferrer')
      // Only clear the basket once the depot has the request. On failure the
      // basket and form stay intact so the customer can retry or use WhatsApp.
      if (outcome.status === 'sent') clear()
    } catch {
      const reference =
        lastRiceReference(business) ?? nextRiceReference(business)
      setResult({ status: 'error', reference })
      setStatus('done')
      setWaSendUrl(null)
    }
  }

  const handleRegionConfirm = (region: OrderRegion) => {
    setSelectedRegion(region)
    void finalSubmit(region)
  }

  if (status === 'done' && result) {
    const whatsappUrl =
      waSendUrl ??
      (result.status === 'error'
        ? riceWaLink(
            business,
            riceQuoteMessage(business, { ...form, lines }, result.reference, selectedRegion?.label),
          )
        : null)
    return (
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: easeOut }}
        role="status"
        className="rounded-[2rem] border border-accent/15 bg-white p-8 text-center shadow-card sm:p-12"
      >
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-accent/10 text-accent">
          <CheckCircle2 className="size-8" aria-hidden />
        </span>
        <h2 className="mt-6 font-display text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
          Your quote request is ready.
        </h2>
        <p className="mx-auto mt-3 max-w-lg leading-relaxed text-charcoal/60">
          {result.status === 'sent'
            ? 'We have received your request and will send the current rice range and prices.'
            : 'We could not send your request right now. Please try again.'}
        </p>
        <div className="mx-auto mt-7 max-w-sm rounded-2xl bg-cream/60 p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/45">
            Quote reference
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tracking-tight text-accent">
            {result.reference}
          </p>
        </div>
        {result.status === 'sent' && whatsappUrl && (
          <div className="mx-auto mt-6 flex max-w-sm flex-col gap-3">
            <ButtonAnchor
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="wine"
              className="w-full"
            >
              Send on WhatsApp
              <ArrowRight className="size-4" aria-hidden />
            </ButtonAnchor>
          </div>
        )}
        {result.status === 'error' && (
          <div className="mx-auto mt-6 flex max-w-sm flex-col gap-3">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-white"
              >
                Send via WhatsApp instead
                <ArrowRight className="size-4" aria-hidden />
              </a>
            )}
            <Button
              type="button"
              variant="ivory"
              onClick={() => {
                setStatus('idle')
                setResult(null)
              }}
            >
              Try again
            </Button>
          </div>
        )}
      </motion.div>
    )
  }

  return (
    <>
      <form
        onSubmit={onSubmit}
        noValidate
        className="overflow-hidden rounded-[2rem] border border-charcoal/10 bg-white shadow-card"
      >
      <div className="border-b border-charcoal/10 bg-cream/50 px-6 py-5 sm:px-8">
        <div className="flex items-center justify-between gap-3">
          {steps.map((label, index) => (
            <div key={label} className="flex flex-1 items-center gap-2">
              <span
                className={cn(
                  'grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold',
                  index < step
                    ? 'bg-accent text-white'
                    : index === step
                      ? 'bg-wine-900 text-white'
                      : 'bg-white text-charcoal/40',
                )}
              >
                {index < step ? <Check className="size-4" aria-hidden /> : index + 1}
              </span>
              <span
                className={cn(
                  'hidden text-xs font-semibold sm:block',
                  index === step ? 'text-charcoal' : 'text-charcoal/45',
                )}
              >
                {label}
              </span>
              {index < steps.length - 1 && <span className="h-px flex-1 bg-charcoal/10" />}
            </div>
          ))}
        </div>
        <div className="mt-4 h-1 overflow-hidden rounded-full bg-charcoal/10">
          <motion.div
            animate={{ width: `${((step + 1) / steps.length) * 100}%` }}
            transition={{ duration: 0.4, ease: easeOut }}
            className="h-full rounded-full bg-accent"
          />
        </div>
      </div>

      <div className="px-6 py-7 sm:px-8 sm:py-9">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="requirements"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: easeOut }}
            >
              <h3 className="font-display text-xl font-semibold text-charcoal">
                What do you need?
              </h3>
              <p className="mt-1 text-sm text-charcoal/55">
                Pick a known product or describe your requirements in your own words.
              </p>

              <div className="mt-6">
                <label htmlFor="quote-business" className="text-sm font-medium text-charcoal">
                  Business name
                </label>
                <input
                  id="quote-business"
                  value={form.businessName}
                  onChange={(event) => set('businessName', event.target.value)}
                  autoComplete="organization"
                  aria-invalid={Boolean(errors.businessName)}
                  className={cn(fieldClass, errors.businessName && 'border-flame/60')}
                  placeholder="Your business name"
                />
                {errors.businessName && (
                  <p className="mt-1 text-xs text-flame">{errors.businessName}</p>
                )}
              </div>

              {lines.length > 0 && (
                <div className="mt-6">
                  <p className="text-sm font-medium text-charcoal">Selected products</p>
                  <ul className="mt-3 space-y-2">
                    {lines.map((line) => {
                      const product = riceProducts.find((item) => item.id === line.productId)
                      if (!product) return null
                      return (
                        <li
                          key={line.productId}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-charcoal/10 bg-cream/40 px-4 py-3"
                        >
                          <span className="text-sm font-medium text-charcoal">{product.name}</span>
                          <span className="flex items-center gap-2">
                            <QuantityStepper
                              size="sm"
                              value={line.quantity}
                              onChange={(quantity) => setQuantity(line.productId, quantity)}
                              label={product.name}
                            />
                            <button
                              type="button"
                              onClick={() => remove(line.productId)}
                              aria-label={`Remove ${product.name}`}
                              className="grid size-8 place-items-center rounded-full text-charcoal/40 hover:text-flame"
                            >
                              <Trash2 className="size-3.5" aria-hidden />
                            </button>
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}

              <div className="mt-6">
                <label htmlFor="quote-requirements" className="text-sm font-medium text-charcoal">
                  Requirements
                </label>
                <textarea
                  id="quote-requirements"
                  rows={4}
                  value={form.requirements}
                  onChange={(event) => set('requirements', event.target.value)}
                  aria-invalid={Boolean(errors.requirements)}
                  placeholder="Rice type, quantity, bag size, or anything else you need"
                  className={cn(
                    'mt-1.5 w-full rounded-xl border border-charcoal/15 bg-white px-4 py-3 text-sm text-charcoal outline-none placeholder:text-charcoal/35 focus:border-accent focus:ring-2 focus:ring-accent/15',
                    errors.requirements && 'border-flame/60',
                  )}
                />
                {errors.requirements && (
                  <p className="mt-1 text-xs text-flame">{errors.requirements}</p>
                )}
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="fulfilment"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: easeOut }}
            >
              <h3 className="font-display text-xl font-semibold text-charcoal">
                How should we handle it?
              </h3>
              <fieldset className="mt-5 grid gap-3 sm:grid-cols-2">
                {(['collection', 'delivery'] as const).map((method) => (
                  <label
                    key={method}
                    className={cn(
                      'flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors',
                      form.method === method
                        ? 'border-accent bg-accent/[0.04]'
                        : 'border-charcoal/15 bg-white',
                    )}
                  >
                    <input
                      type="radio"
                      name="quote-method"
                      value={method}
                      checked={form.method === method}
                      onChange={() => {
                        set('method', method)
                        setSelectedRegion(null)
                      }}
                      className="mt-1 accent-accent"
                    />
                    <span>
                      <span className="block text-sm font-semibold capitalize text-charcoal">
                        {method}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-charcoal/50">
                        {method === 'collection'
                          ? 'Collect by arrangement at your chosen region.'
                          : 'Tell us where you would like delivery.'}
                      </span>
                    </span>
                  </label>
                ))}
              </fieldset>

              <div className="mt-5">
                <label htmlFor="quote-region" className="text-sm font-medium text-charcoal">
                  Region
                </label>
                <select
                  id="quote-region"
                  value={selectedRegion?.id ?? ''}
                  onChange={(event) => {
                    const found = regionsForBusiness(business).find(
                      (entry) => entry.slug === event.target.value,
                    )
                    setSelectedRegion(
                      found ? { id: found.slug, label: found.branch.city } : null,
                    )
                  }}
                  className={cn(fieldClass, 'mt-1.5')}
                >
                  <option value="" disabled>
                    Select a region
                  </option>
                  {regionsForBusiness(business).map(({ branch, slug }) => (
                    <option key={slug} value={slug}>
                      {branch.city}
                    </option>
                  ))}
                </select>
                {form.method === 'collection' && selectedBranch && (
                  <p className="mt-2 text-xs leading-relaxed text-charcoal/50">
                    {selectedBranch.address}
                  </p>
                )}
              </div>

              {form.method === 'delivery' && (
                <div className="mt-5">
                  <label htmlFor="quote-location" className="text-sm font-medium text-charcoal">
                    Delivery location
                  </label>
                  <input
                    id="quote-location"
                    value={form.deliveryLocation}
                    onChange={(event) => set('deliveryLocation', event.target.value)}
                    aria-invalid={Boolean(errors.deliveryLocation)}
                    placeholder="Area, city"
                    className={cn(fieldClass, errors.deliveryLocation && 'border-flame/60')}
                  />
                  {errors.deliveryLocation && (
                    <p className="mt-1 text-xs text-flame">{errors.deliveryLocation}</p>
                  )}
                </div>
              )}

              <div className="mt-5">
                <label htmlFor="quote-notes" className="text-sm font-medium text-charcoal">
                  Notes <span className="font-normal text-charcoal/40">(optional)</span>
                </label>
                <textarea
                  id="quote-notes"
                  rows={4}
                  maxLength={500}
                  value={form.notes}
                  onChange={(event) => set('notes', event.target.value)}
                  placeholder="Delivery timing, preferred contact method, or anything else"
                  className="mt-1.5 w-full rounded-xl border border-charcoal/15 bg-white px-4 py-3 text-sm text-charcoal outline-none placeholder:text-charcoal/35 focus:border-accent focus:ring-2 focus:ring-accent/15"
                />
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="details"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: easeOut }}
            >
              <h3 className="font-display text-xl font-semibold text-charcoal">
                Where should we reply?
              </h3>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="quote-name" className="text-sm font-medium text-charcoal">
                    Your name
                  </label>
                  <input
                    id="quote-name"
                    value={form.contactName}
                    onChange={(event) => set('contactName', event.target.value)}
                    autoComplete="name"
                    aria-invalid={Boolean(errors.contactName)}
                    className={cn(fieldClass, errors.contactName && 'border-flame/60')}
                    placeholder="Full name"
                  />
                  {errors.contactName && (
                    <p className="mt-1 text-xs text-flame">{errors.contactName}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="quote-phone" className="text-sm font-medium text-charcoal">
                    Phone / WhatsApp
                  </label>
                  <input
                    id="quote-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(event) => set('phone', event.target.value)}
                    autoComplete="tel"
                    aria-invalid={Boolean(errors.phone)}
                    className={cn(fieldClass, errors.phone && 'border-flame/60')}
                    placeholder="+234 ..."
                  />
                  {errors.phone && <p className="mt-1 text-xs text-flame">{errors.phone}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="quote-email" className="text-sm font-medium text-charcoal">
                    Email <span className="font-normal text-charcoal/40">(optional)</span>
                  </label>
                  <input
                    id="quote-email"
                    type="email"
                    value={form.email}
                    onChange={(event) => set('email', event.target.value)}
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    className={cn(fieldClass, errors.email && 'border-flame/60')}
                    placeholder="you@example.com"
                  />
                  {errors.email && <p className="mt-1 text-xs text-flame">{errors.email}</p>}
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-cream/60 p-5 text-sm text-charcoal/65">
                <p className="font-semibold text-charcoal">Review</p>
                <p className="mt-2">
                  {form.businessName} · {lines.length > 0 ? `${lines.length} product(s)` : 'Custom requirements'}
                </p>
                <p className="mt-1 capitalize">{form.method}</p>
                {form.method === 'delivery' && form.deliveryLocation && (
                  <p className="mt-1">Deliver to: {form.deliveryLocation}</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div aria-hidden className="absolute -left-[9999px] top-0">
          <label htmlFor="quote-website">Website</label>
          <input
            id="quote-website"
            name="company_website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />
        </div>

        <div className="mt-6">
          <TurnstileWidget onToken={onToken} />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          {step > 0 ? (
            <Button type="button" variant="ghost" onClick={back}>
              <ArrowLeft className="size-4" aria-hidden />
              Back
            </Button>
          ) : (
            <span />
          )}
          {step < 2 ? (
            <Button
              type="button"
              variant="wine"
              onClick={advance}
              disabled={step === 1 && !selectedRegion}
              size="lg"
            >
              Continue
              <ArrowRight className="size-4" aria-hidden />
            </Button>
          ) : (
            <Button type="submit" variant="wine" size="lg" disabled={status === 'sending'}>
              {status === 'sending' ? 'Preparing...' : 'Continue'}
              {status !== 'sending' && <ArrowRight className="size-4" aria-hidden />}
            </Button>
          )}
        </div>
      </div>
      </form>
      <RegionDialog
        open={showRegionDialog}
        onClose={() => setShowRegionDialog(false)}
        onConfirm={handleRegionConfirm}
        initialSelectedId={selectedRegion?.id ?? null}
      />
    </>
  )
}

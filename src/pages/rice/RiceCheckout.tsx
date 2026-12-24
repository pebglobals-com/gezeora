import { useCallback, useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShoppingBag,
  Store,
  Truck,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { ProductThumb } from '@/components/product/ProductThumb'
import { RegionDialog } from '@/components/checkout/RegionDialog'
import { Button, ButtonAnchor, ButtonLink } from '@/components/ui/Button'
import { TurnstileWidget } from '@/components/ui/TurnstileWidget'
import {
  businessDisplayName,
  businessShortDisplayName,
  regionsForBusiness,
  waHrefFor,
  type Business,
} from '@/data/businesses'
import { lastRiceReference, nextRiceReference, riceHref, riceWaLink } from '@/data/rice'
import { riceBrandId, riceBrands } from '@/data/rice-gallery'
import type { OrderRegion } from '@/data/regions'
import { useSeo } from '@/hooks/useSeo'
import {
  ORDER_WINDOWS,
  WINDOW_END_MINUTES,
  addDaysISO,
  formatLongDate,
  isWindowEnded,
  lagosNowMinutes,
  lagosTodayISO,
} from '@/lib/order-date'
import { riceQuoteMessage, submitRiceQuote, type QuoteResult } from '@/lib/orders'
import { useRiceQuoteStore } from '@/store/quote'
import { cn } from '@/lib/utils'

interface RiceCheckoutForm {
  name: string
  phone: string
  email: string
  method: 'collection' | 'delivery'
  address: string
  date: string
  window: 'morning' | 'afternoon' | 'late'
  notes: string
}

type FormErrors = Partial<Record<'name' | 'phone' | 'email' | 'address' | 'date', string>>

const windows = ORDER_WINDOWS

const fieldClass =
  'mt-1.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-4 text-sm text-charcoal placeholder:text-charcoal/30 focus:border-accent/30 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/50'

export function RiceCheckout({ business }: { business: Business }) {
  useSeo({
    title: `Checkout · ${businessDisplayName(business)}`,
    description: `Confirm your ${businessDisplayName(business)} order details and send them on WhatsApp.`,
  })

  const lines = useRiceQuoteStore((state) => state.lines)
  const clear = useRiceQuoteStore((state) => state.clear)

  const [form, setForm] = useState<RiceCheckoutForm>({
    name: '',
    phone: '',
    email: '',
    method: 'collection',
    address: '',
    date: '',
    window: 'morning',
    notes: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [result, setResult] = useState<QuoteResult | null>(null)
  const [waSendUrl, setWaSendUrl] = useState<string | null>(null)
  const [showRegionDialog, setShowRegionDialog] = useState(false)
  const [selectedRegion, setSelectedRegion] = useState<OrderRegion | null>(null)
  const [turnstileToken, setTurnstileToken] = useState<string | undefined>(undefined)
  const [website, setWebsite] = useState('')
  const onToken = useCallback((value: string | null) => setTurnstileToken(value ?? undefined), [])

  const items = lines.flatMap((line) => {
    const brand = riceBrands.find((item) => riceBrandId(item.image) === line.productId)
    return brand ? [{ line, brand }] : []
  })
  const count = items.reduce((total, item) => total + item.line.quantity, 0)
  const selectedBranch = selectedRegion
    ? regionsForBusiness(business).find((entry) => entry.slug === selectedRegion.id)?.branch
    : undefined

  const todayISO = lagosTodayISO()
  const minDateISO =
    lagosNowMinutes() >= WINDOW_END_MINUTES.late ? addDaysISO(todayISO, 1) : todayISO

  const update = <K extends keyof RiceCheckoutForm>(key: K, value: RiceCheckoutForm[K]) =>
    setForm((previous) => ({ ...previous, [key]: value }))

  const validate = (): boolean => {
    const nextErrors: FormErrors = {}
    if (form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name.'
    }
    const digits = form.phone.replace(/\D/g, '')
    if (digits.length < 10 || digits.length > 15) {
      nextErrors.phone = 'Please enter a valid phone number.'
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.'
    }
    if (form.method === 'delivery' && form.address.trim().length < 5) {
      nextErrors.address = 'Please enter a delivery address.'
    }
    if (!form.date) {
      nextErrors.date = 'Please choose a preferred date.'
    } else if (form.date < lagosTodayISO()) {
      nextErrors.date = 'Please choose a date from today onwards.'
    } else if (isWindowEnded(form.date, form.window)) {
      nextErrors.date =
        'That time window has already ended. Please choose a later window or date.'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!validate()) return
    if (!selectedRegion) return
    setShowRegionDialog(true)
  }

  const finalSubmit = async (region: OrderRegion) => {
    setShowRegionDialog(false)
    setSelectedRegion(region)
    setStatus('sending')
    const payload = {
      businessName: '',
      contactName: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      method: form.method,
      deliveryLocation: form.method === 'delivery' ? form.address.trim() : '',
      requirements: '',
      notes: form.notes.trim(),
      region: region.label,
      lines,
      cfTurnstile: turnstileToken,
      company_website: website,
    }
    try {
      const outcome = await submitRiceQuote(business, payload)
      setResult(outcome)
      setStatus('done')
      const message = riceQuoteMessage(business, payload, outcome.reference, region.label)
      const branch = regionsForBusiness(business).find(
        (entry) => entry.slug === region.id,
      )?.branch
      const href = branch
        ? waHrefFor(branch.whatsapp, message)
        : waHrefFor(business.contact.whatsapp, message)
      setWaSendUrl(href)
      if (href) window.open(href, '_blank', 'noopener,noreferrer')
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

  if (items.length === 0 && status !== 'done') {
    return (
      <section className="bg-ivory">
        <div className="container-x flex min-h-[65svh] items-center justify-center py-20">
          <div className="max-w-md text-center">
            <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-accent/10 text-accent">
              <ShoppingBag className="size-7" aria-hidden />
            </span>
            <p className="eyebrow-gold mt-6 justify-center">Checkout</p>
            <h1 className="mt-3 font-display text-[clamp(2rem,4vw,2.8rem)] font-semibold tracking-[-0.03em] text-charcoal">
              Your cart is empty.
            </h1>
            <p className="mt-3 text-base leading-relaxed text-charcoal/55">
              Add a few brands to your cart before heading to checkout.
            </p>
            <ButtonLink to={riceHref(business, '/order')} variant="wine" size="lg" className="mt-7">
              <ArrowLeft className="size-4" aria-hidden />
              Browse brands
            </ButtonLink>
          </div>
        </div>
      </section>
    )
  }

  if (status === 'done' && result) {
    const fallbackWaUrl =
      waSendUrl ??
      (result.status === 'error'
        ? riceWaLink(
            business,
            riceQuoteMessage(
              business,
              {
                businessName: '',
                contactName: form.name.trim(),
                phone: form.phone.trim(),
                email: form.email.trim(),
                method: form.method,
                deliveryLocation: form.method === 'delivery' ? form.address.trim() : '',
                requirements: '',
                notes: form.notes.trim(),
                region: selectedRegion?.label,
                lines,
              },
              result.reference,
              selectedRegion?.label,
            ),
          )
        : null)
    const sent = result.status === 'sent'
    return (
      <section className="bg-ivory">
        <div className="container-x py-16 sm:py-20">
          <div
            role="status"
            className="mx-auto max-w-2xl rounded-[2rem] border border-accent/15 bg-white p-8 text-center shadow-card sm:p-12"
          >
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-accent/10 text-accent">
              <CheckCircle2 className="size-8" aria-hidden />
            </span>
            <h1 className="mt-6 font-display text-[clamp(1.8rem,3.5vw,2.6rem)] font-semibold tracking-[-0.03em] text-charcoal">
              Your order is ready.
            </h1>
            <p className="mx-auto mt-3 max-w-lg leading-relaxed text-charcoal/60">
              {sent
                ? 'We have received your order and will confirm availability and pricing on WhatsApp.'
                : 'We could not send your order right now. Please try again.'}
            </p>
            <div className="mx-auto mt-8 max-w-sm rounded-2xl bg-cream/60 p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-charcoal/45">
                Order reference
              </p>
              <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-accent">
                {result.reference}
              </p>
              <p className="mt-2 text-xs text-charcoal/50">
                {sent
                  ? 'Our team will use this reference when they contact you.'
                  : 'Quote this reference when you send your WhatsApp message.'}
              </p>
            </div>
            <div className="mx-auto mt-6 flex max-w-sm flex-col gap-3">
              {fallbackWaUrl && (
                <ButtonAnchor
                  href={fallbackWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="wine"
                  className="w-full"
                >
                  {sent ? 'Send on WhatsApp' : 'Send via WhatsApp instead'}
                  <ArrowRight className="size-4" aria-hidden />
                </ButtonAnchor>
              )}
              {!sent && (
                <Button
                  type="button"
                  variant="ivory"
                  className="w-full"
                  onClick={() => {
                    setStatus('idle')
                    setResult(null)
                    setWaSendUrl(null)
                  }}
                >
                  Try again
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="bg-ivory">
      <div className="container-x py-10 sm:py-14">
        <nav aria-label="Breadcrumb" className="text-xs text-charcoal/45">
          <ol className="flex items-center gap-2">
            <li>
              <Link to={riceHref(business)} className="transition-colors hover:text-charcoal">
                {businessShortDisplayName(business)}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link to={riceHref(business, '/cart')} className="transition-colors hover:text-charcoal">
                Cart
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="font-medium text-charcoal/70">
              Checkout
            </li>
          </ol>
        </nav>

        <div className="mt-6 max-w-2xl">
          <p className="eyebrow-gold">Checkout</p>
          <h1 className="mt-3 font-display text-[clamp(2.1rem,4vw,3.2rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-charcoal">
            Place your order.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-charcoal/60">
            Confirm your details and send them on WhatsApp.
          </p>
        </div>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.5fr_0.9fr]">
          <form
            onSubmit={onSubmit}
            noValidate
            className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-soft sm:p-8"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="checkout-name" className="text-sm font-medium text-charcoal">
                  Full name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  aria-invalid={Boolean(errors.name)}
                  onChange={(event) => update('name', event.target.value)}
                  placeholder="Your full name"
                  className={cn(fieldClass, errors.name && 'border-flame/60')}
                />
                {errors.name && <p className="mt-1 text-xs text-flame">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="checkout-phone" className="text-sm font-medium text-charcoal">
                  Phone / WhatsApp
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  aria-invalid={Boolean(errors.phone)}
                  onChange={(event) => update('phone', event.target.value)}
                  placeholder="+234 ..."
                  className={cn(fieldClass, errors.phone && 'border-flame/60')}
                />
                {errors.phone && <p className="mt-1 text-xs text-flame">{errors.phone}</p>}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="checkout-email" className="text-sm font-medium text-charcoal">
                  Email <span className="font-normal text-charcoal/40">(optional)</span>
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  aria-invalid={Boolean(errors.email)}
                  onChange={(event) => update('email', event.target.value)}
                  placeholder="you@example.com"
                  className={cn(fieldClass, errors.email && 'border-flame/60')}
                />
                {errors.email && <p className="mt-1 text-xs text-flame">{errors.email}</p>}
              </div>
            </div>

            <fieldset className="mt-6">
              <legend className="text-sm font-medium text-charcoal">
                How would you like to receive your order?
              </legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors',
                    form.method === 'collection'
                      ? 'border-accent bg-accent/5/60'
                      : 'border-charcoal/15 bg-white hover:border-accent/25',
                  )}
                >
                  <input
                    type="radio"
                    name="method"
                    value="collection"
                    checked={form.method === 'collection'}
                    onChange={() => {
                      update('method', 'collection')
                      setSelectedRegion(null)
                    }}
                    className="mt-1 accent-accent"
                  />
                  <span>
                    <span className="flex items-center gap-2 text-sm font-semibold text-charcoal">
                      <Store className="size-4 text-accent" aria-hidden />
                      Collection
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-charcoal/50">
                      Collect by arrangement at your chosen region.
                    </span>
                  </span>
                </label>

                <label
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors',
                    form.method === 'delivery'
                      ? 'border-accent bg-accent/5/60'
                      : 'border-charcoal/15 bg-white hover:border-accent/25',
                  )}
                >
                  <input
                    type="radio"
                    name="method"
                    value="delivery"
                    checked={form.method === 'delivery'}
                    onChange={() => {
                      update('method', 'delivery')
                      setSelectedRegion(null)
                    }}
                    className="mt-1 accent-accent"
                  />
                  <span>
                    <span className="flex items-center gap-2 text-sm font-semibold text-charcoal">
                      <Truck className="size-4 text-accent" aria-hidden />
                      Delivery
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-charcoal/50">
                      Tell us where you would like delivery.
                    </span>
                  </span>
                </label>
              </div>

              <div className="mt-4">
                <label htmlFor="checkout-region" className="text-sm font-medium text-charcoal">
                  Region
                </label>
                <select
                  id="checkout-region"
                  value={selectedRegion?.id ?? ''}
                  onChange={(event) => {
                    const found = regionsForBusiness(business).find(
                      (entry) => entry.slug === event.target.value,
                    )
                    setSelectedRegion(
                      found ? { id: found.slug, label: found.branch.city } : null,
                    )
                  }}
                  className={cn(fieldClass, 'mt-1.5 h-12')}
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
            </fieldset>

            {form.method === 'delivery' && (
              <div className="mt-4">
                <label htmlFor="address" className="text-sm font-medium text-charcoal">
                  Delivery address
                </label>
                <input
                  id="address"
                  type="text"
                  autoComplete="street-address"
                  value={form.address}
                  aria-invalid={Boolean(errors.address)}
                  onChange={(event) => update('address', event.target.value)}
                  placeholder="Area, city"
                  className={cn(fieldClass, errors.address && 'border-flame/60')}
                />
                {errors.address && <p className="mt-1 text-xs text-flame">{errors.address}</p>}
              </div>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="slot-date" className="text-sm font-medium text-charcoal">
                  Choose your preferred date
                </label>
                <input
                  id="slot-date"
                  type="date"
                  required
                  min={minDateISO}
                  value={form.date}
                  aria-invalid={Boolean(errors.date)}
                  aria-describedby={errors.date ? 'slot-date-error' : undefined}
                  onChange={(event) => update('date', event.target.value)}
                  onClick={(event) => {
                    try {
                      event.currentTarget.showPicker()
                    } catch {
                      // Older browsers open the calendar natively on focus.
                    }
                  }}
                  className={cn(
                    fieldClass,
                    'h-12 cursor-pointer',
                    errors.date && 'border-flame/60',
                  )}
                />
                {errors.date && (
                  <p id="slot-date-error" className="mt-1 text-xs text-flame">
                    {errors.date}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="slot-window" className="text-sm font-medium text-charcoal">
                  Time window (8AM–6PM)
                </label>
                <select
                  id="slot-window"
                  value={form.window}
                  onChange={(event) =>
                    update('window', event.target.value as RiceCheckoutForm['window'])
                  }
                  className={cn(fieldClass, 'h-12')}
                >
                  {Object.entries(windows).map(([value, label]) => (
                    <option
                      key={value}
                      value={value}
                      disabled={
                        form.date === todayISO &&
                        isWindowEnded(form.date, value as RiceCheckoutForm['window'])
                      }
                    >
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="notes" className="text-sm font-medium text-charcoal">
                Notes <span className="font-normal text-charcoal/40">(optional)</span>
              </label>
              <textarea
                id="notes"
                rows={3}
                maxLength={500}
                value={form.notes}
                onChange={(event) => update('notes', event.target.value)}
                placeholder="Anything else we should know"
                className="mt-1.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-4 py-3 text-sm text-charcoal placeholder:text-charcoal/30 focus:border-accent/30 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/50"
              />
            </div>

            <div aria-hidden className="absolute -left-[9999px] top-0">
              <label htmlFor="checkout-website">Website</label>
              <input
                id="checkout-website"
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

            <Button
              type="submit"
              variant="wine"
              size="lg"
              disabled={!selectedRegion || status === 'sending'}
              className="mt-6 w-full"
            >
              {status === 'sending' ? 'Preparing...' : 'Continue'}
              {status !== 'sending' && <ArrowRight className="size-4" aria-hidden />}
            </Button>
            <p className="mt-3 text-center text-[11px] leading-relaxed text-charcoal/40">
              Continue to confirm your region, then submit to open WhatsApp with your order
              details. Prices are confirmed on WhatsApp before your order is prepared.
            </p>
          </form>

          <aside className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-soft lg:sticky lg:top-28">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold tracking-tight text-charcoal">
                Order summary
              </h2>
              <Link
                to={riceHref(business, '/cart')}
                className="text-xs font-semibold text-wine hover:underline"
              >
                Edit cart
              </Link>
            </div>

            <ul className="mt-5 space-y-3">
              {items.map(({ line, brand }) => (
                <li key={line.productId} className="flex items-center gap-3">
                  <ProductThumb
                    product={{ image: brand.image, name: brand.caption, alt: brand.alt }}
                    className="h-14 w-12 shrink-0"
                    sizes="48px"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-charcoal">{brand.caption}</p>
                    <p className="text-xs text-charcoal/45">Qty {line.quantity}</p>
                  </div>
                  <p className="shrink-0 text-xs font-semibold text-charcoal/60">
                    Price on request
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex items-center justify-between border-t border-charcoal/10 pt-4 text-sm">
              <span className="text-charcoal/55">Subtotal ({count} items)</span>
              <span className="font-semibold text-charcoal">On request</span>
            </div>
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-charcoal/55">Preferred date</span>
              <span className="text-right font-semibold text-charcoal">
                {form.date
                  ? `${formatLongDate(form.date)}, ${windows[form.window]}`
                  : 'Not chosen yet'}
              </span>
            </div>

            <p className="mt-4 rounded-2xl bg-cream/60 px-4 py-3 text-xs leading-relaxed text-charcoal/55">
              Prices are confirmed on WhatsApp before your order is prepared.
            </p>
          </aside>
        </div>
      </div>
      <RegionDialog
        open={showRegionDialog}
        onClose={() => setShowRegionDialog(false)}
        onConfirm={handleRegionConfirm}
        initialSelectedId={selectedRegion?.id ?? null}
      />
    </section>
  )
}

import { useCallback, useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  ShoppingBag,
  Store,
  Truck,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { ProductThumb } from '@/components/product/ProductThumb'
import { RegionDialog } from '@/components/checkout/RegionDialog'
import { Button, ButtonAnchor, ButtonLink } from '@/components/ui/Button'
import { TurnstileWidget } from '@/components/ui/TurnstileWidget'
import { bakery, bakeryHref, bakeryWaLink, nextBakeryReference } from '@/data/bakery'
import {
  businessDisplayName,
  businessShortDisplayName,
  regionsForBusiness,
  waHrefFor,
} from '@/data/businesses'
import { products } from '@/data/products'
import type { OrderRegion } from '@/data/regions'
import { useSeo } from '@/hooks/useSeo'
import { formatNaira, priceLabel } from '@/lib/format'
import { submitBakeryOrder } from '@/lib/orders'
import { cardPaymentsEnabled, initializeCardPayment, verifyPayment } from '@/lib/payments'
import { useBakeryCartStore } from '@/store/cart'
import { cn } from '@/lib/utils'

interface CheckoutForm {
  name: string
  phone: string
  email: string
  method: 'pickup' | 'delivery'
  address: string
  date: string
  window: 'morning' | 'afternoon' | 'late'
  wholesale: boolean
  notes: string
}

type FormErrors = Partial<Record<'name' | 'phone' | 'email' | 'address' | 'date', string>>

const windows: Record<CheckoutForm['window'], string> = {
  morning: '8:00 AM – 12:00 PM',
  afternoon: '12:00 PM – 4:00 PM',
  late: '4:00 PM – 6:00 PM',
}

const windowEndMinutes: Record<CheckoutForm['window'], number> = {
  morning: 12 * 60,
  afternoon: 16 * 60,
  late: 18 * 60,
}

/** Today's date (yyyy-mm-dd) in Africa/Lagos time. */
function lagosTodayISO(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

/** Minutes since midnight (Africa/Lagos) right now. */
function lagosNowMinutes(): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Lagos',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date())
  const hour = Number(parts.find((part) => part.type === 'hour')?.value ?? 0)
  const minute = Number(parts.find((part) => part.type === 'minute')?.value ?? 0)
  return hour * 60 + minute
}

function addDaysISO(iso: string, days: number): string {
  const [year, month, day] = iso.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day + days))
  return date.toISOString().slice(0, 10)
}

/** "2026-12-31" -> "Thu, 31 Dec 2026" */
function formatLongDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number)
  if (!year || !month || !day) return iso
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)))
}

const fieldClass =
  'mt-1.5 w-full rounded-xl border border-charcoal/15 bg-cream/40 px-4 text-sm text-charcoal placeholder:text-charcoal/30 focus:border-accent/30 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/50'

export default function Checkout() {
  useSeo({
    title: `Checkout · ${businessDisplayName(bakery)}`,
    description: `Confirm your ${businessDisplayName(bakery)} order details and send them on WhatsApp.`,
  })
  const navigate = useNavigate()
  const lines = useBakeryCartStore((state) => state.lines)
  const clear = useBakeryCartStore((state) => state.clear)

  const [form, setForm] = useState<CheckoutForm>({
    name: '',
    phone: '',
    email: '',
    method: 'pickup',
    address: '',
    date: '',
    window: 'morning',
    wholesale: false,
    notes: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitted, setSubmitted] = useState(false)
  const [waHref, setWaHref] = useState<string | null>(null)
  const [formError, setFormError] = useState('')
  const [payByCard, setPayByCard] = useState(false)
  const [showRegionDialog, setShowRegionDialog] = useState(false)
  const [selectedRegion, setSelectedRegion] = useState<OrderRegion | null>(null)
  const [turnstileToken, setTurnstileToken] = useState<string | undefined>(undefined)
  const [website, setWebsite] = useState('')
  const onToken = useCallback((value: string | null) => setTurnstileToken(value ?? undefined), [])

  const items = lines.flatMap((line) => {
    const product = products.find((item) => item.id === line.productId)
    return product ? [{ line, product }] : []
  })
  const orderItems = lines.map((line) => ({
    productId: line.productId,
    quantity: line.quantity,
    size: line.size?.label,
  }))

  const count = items.reduce((total, item) => total + item.line.quantity, 0)
  const hasOnRequest = items.some((item) => item.product.price === 0)
  const knownSubtotal = items.reduce(
    (total, item) =>
      total +
      (item.product.price > 0 ? item.product.price * item.line.quantity : 0),
    0,
  )
  const canPayByCard = cardPaymentsEnabled() && !hasOnRequest && knownSubtotal > 0

  if (items.length === 0) {
    return (
      <section className="bg-ivory">
        <div className="container-x flex min-h-[65svh] items-center justify-center py-20">
          <div className="max-w-md text-center">
            <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-accent/10 text-wine">
              <ShoppingBag className="size-7" aria-hidden />
            </span>
            <p className="eyebrow-gold mt-6 justify-center">Checkout</p>
            <h1 className="mt-3 font-display text-[clamp(2rem,4vw,2.8rem)] font-semibold tracking-[-0.03em] text-charcoal">
              Your cart is empty.
            </h1>
            <p className="mt-3 text-base leading-relaxed text-charcoal/55">
              Add a few favourites to your cart before heading to checkout.
            </p>
            <ButtonLink to={bakeryHref('/shop')} variant="wine" size="lg" className="mt-7">
              <ArrowLeft className="size-4" aria-hidden />
              Back to the shop
            </ButtonLink>
          </div>
        </div>
      </section>
    )
  }

  const update = <K extends keyof CheckoutForm>(key: K, value: CheckoutForm[K]) =>
    setForm((previous) => ({ ...previous, [key]: value }))

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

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
    if (payByCard && !form.email.trim()) {
      nextErrors.email = 'Email is required for card payment.'
    }
    if (!form.date) {
      nextErrors.date = 'Please choose a preferred date.'
    } else if (form.date < lagosTodayISO()) {
      nextErrors.date = 'Please choose a date from today onwards.'
    } else if (
      form.date === lagosTodayISO() &&
      lagosNowMinutes() >= windowEndMinutes[form.window]
    ) {
      nextErrors.date = 'That time window has already ended. Please choose a later window or date.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    if (!selectedRegion) return
    setShowRegionDialog(true)
  }

  const proceedWithRegion = (region: OrderRegion) => {
    setShowRegionDialog(false)

    if (payByCard) {
      const reference = nextBakeryReference()
      const paystackReference = `${reference}-${Date.now()}`
      initializeCardPayment({
        email: form.email.trim(),
        amountNaira: knownSubtotal,
        reference: paystackReference,
        onSuccess: async (paidReference) => {
          try {
            const paid = await verifyPayment(paidReference)
            if (!paid) {
              setFormError('We could not confirm your payment. Please contact us.')
              return
            }
            const result = await submitBakeryOrder({
              customerName: form.name.trim(),
              phone: form.phone.trim(),
              email: form.email.trim(),
              business: bakery.slug,
              reference,
slot: `${formatLongDate(form.date)}, ${windows[form.window]}`,
              date: form.date,
              wholesale: form.wholesale,
              region: region.label,
              fulfilment:
                form.method === 'pickup' ? 'Pickup at the bakery' : 'Delivery enquiry',
              notes: form.notes.trim(),
              items: orderItems,
              paid: true,
              paymentReference: paidReference,
              cfTurnstile: turnstileToken,
              company_website: website,
            })
            if (!result.ok) throw new Error('Order failed')
            clear()
            navigate(bakeryHref('/order-confirmation'), {
              state: { reference: result.reference ?? reference, paid: result.paid, card: true },
            })
          } catch {
            setFormError('We could not save your order. Please contact us on WhatsApp.')
          }
        },
      })
      return
    }

    const reference = nextBakeryReference()
    const itemLines = items
      .map(({ line, product }) => {
        const size = line.size ? ` (${line.size.label})` : ' (size to be confirmed)'
        return `- ${product.name}${size} x${line.quantity}`
      })
      .join('\n')
    const fulfilment =
      form.method === 'pickup'
        ? 'Pickup at the bakery'
        : `Delivery to: ${form.address.trim()}`

    const message = [
      `Hello ${businessDisplayName(bakery)}, I would like to place an order.`,
      `Reference: ${reference}`,
      '',
      `Name: ${form.name.trim()}`,
      `Phone: ${form.phone.trim()}`,
      form.email.trim() ? `Email: ${form.email.trim()}` : null,
      `Fulfilment: ${fulfilment}`,
      `Region: ${region.label}`,
      `Slot: ${formatLongDate(form.date)}, ${windows[form.window]}`,
      `Order type: ${form.wholesale ? 'Wholesale / bulk enquiry' : 'Regular order'}`,
      form.notes.trim() ? `Notes: ${form.notes.trim()}` : null,
      '',
      'Items:',
      itemLines,
      '',
      'Please confirm availability and pricing.',
    ]
      .filter((line): line is string => line !== null)
      .join('\n')

    const regionBranch = regionsForBusiness(bakery).find(
      (entry) => entry.slug === region.id,
    )?.branch
    const href = regionBranch
      ? waHrefFor(regionBranch.whatsapp, message)
      : bakeryWaLink(message)
    setWaHref(href)
    setSubmitted(true)
    if (href) window.open(href, '_blank', 'noopener,noreferrer')
    void submitBakeryOrder({
      customerName: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      business: bakery.slug,
      reference,
slot: `${formatLongDate(form.date)}, ${windows[form.window]}`,
      date: form.date,
      wholesale: form.wholesale,
      region: region.label,
      fulfilment: form.method === 'pickup' ? 'Pickup at the bakery' : 'Delivery enquiry',
      notes: form.notes.trim(),
      items: orderItems,
      paid: false,
      cfTurnstile: turnstileToken,
      company_website: website,
    }).catch(() => {})
    clear()
    navigate(bakeryHref('/order-confirmation'), { state: { reference } })
  }

  const handleRegionConfirm = (region: OrderRegion) => {
    setSelectedRegion(region)
    proceedWithRegion(region)
  }

  const selectedBranch = selectedRegion
    ? regionsForBusiness(bakery).find((entry) => entry.slug === selectedRegion.id)?.branch
    : undefined

  const todayISO = lagosTodayISO()
  const minDateISO =
    lagosNowMinutes() >= windowEndMinutes.late ? addDaysISO(todayISO, 1) : todayISO

  return (
    <section className="bg-ivory">
      <div className="container-x py-10 sm:py-14">
        <nav aria-label="Breadcrumb" className="text-xs text-charcoal/45">
          <ol className="flex items-center gap-2">
            <li>
              <Link to={bakeryHref()} className="transition-colors hover:text-charcoal">
                {businessShortDisplayName(bakery)}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link to={bakeryHref('/cart')} className="transition-colors hover:text-charcoal">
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
          <h1 className="mt-3 text-[clamp(2.1rem,4vw,3.2rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-charcoal">
            Almost there.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-charcoal/60">
            Share your details and send the order to our team on WhatsApp. We will
            confirm availability, pack sizes and pricing before anything is prepared.
          </p>
        </div>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.35fr_0.85fr]">
          {submitted ? (
            <div
              role="status"
              className="rounded-3xl border border-accent/15 bg-white p-8 text-center shadow-soft sm:p-10"
            >
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-accent/10 text-wine">
                <CheckCircle2 className="size-8" aria-hidden />
              </span>
              <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight text-charcoal">
                Your order message is ready.
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-charcoal/55">
                {waHref
                  ? 'We opened WhatsApp with your details and items. Send the message and our team will confirm availability, pack sizes and pricing.'
                  : 'Your order has been recorded. We will confirm availability, pack sizes and pricing with you.'}
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                {waHref && (
                  <ButtonAnchor
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="wine"
                    size="lg"
                  >
                    <MessageCircle className="size-4" aria-hidden />
                    Open WhatsApp again
                  </ButtonAnchor>
                )}
                <ButtonLink to={bakeryHref('/shop')} variant="ivory" size="lg">
                  Continue shopping
                </ButtonLink>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-charcoal/40">
                Your cart is still saved in this browser.
              </p>
              <Link
                to={bakeryHref('/cart')}
                className="mt-4 inline-block text-xs font-semibold text-wine hover:underline"
              >
                Back to cart
              </Link>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-soft sm:p-8"
            >
              <h2 className="font-display text-xl font-semibold tracking-tight text-charcoal">
                Your details
              </h2>
              <p className="mt-1 text-sm text-charcoal/50">
                We use these details only to confirm your order.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="name" className="text-sm font-medium text-charcoal">
                    Full name
                  </label>
                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={(event) => update('name', event.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'name-error' : undefined}
                    placeholder="Your full name"
                    className={cn(fieldClass, 'h-12', errors.name && 'border-flame/60')}
                  />
                  {errors.name && (
                    <p id="name-error" className="mt-1.5 text-xs text-flame">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="phone" className="text-sm font-medium text-charcoal">
                    Phone number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(event) => update('phone', event.target.value)}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'phone-error' : undefined}
                    placeholder="+234 800 000 0000"
                    className={cn(fieldClass, 'h-12', errors.phone && 'border-flame/60')}
                  />
                  {errors.phone && (
                    <p id="phone-error" className="mt-1.5 text-xs text-flame">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="text-sm font-medium text-charcoal">
                    Email <span className="font-normal text-charcoal/40">(optional)</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(event) => update('email', event.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    placeholder="you@example.com"
                    className={cn(fieldClass, 'h-12', errors.email && 'border-flame/60')}
                  />
                  {errors.email && (
                    <p id="email-error" className="mt-1.5 text-xs text-flame">
                      {errors.email}
                    </p>
                  )}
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
                      form.method === 'pickup'
                        ? 'border-accent bg-accent/5/60'
                        : 'border-charcoal/15 bg-white hover:border-accent/25',
                    )}
                  >
                    <input
                      type="radio"
                      name="method"
                      value="pickup"
                      checked={form.method === 'pickup'}
                      onChange={() => {
                        update('method', 'pickup')
                        setSelectedRegion(null)
                      }}
                      className="mt-1 accent-accent"
                    />
                    <span>
                      <span className="flex items-center gap-2 text-sm font-semibold text-charcoal">
                        <Store className="size-4 text-accent" aria-hidden />
                        Pickup at the bakery
                      </span>
                      {selectedBranch && (
                        <span className="mt-1 block text-xs leading-relaxed text-charcoal/50">
                          {selectedBranch.address}
                        </span>
                      )}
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
                        Ask about delivery
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-charcoal/50">
                        We will confirm whether delivery is available for your area.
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
                      const found = regionsForBusiness(bakery).find(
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
                    {regionsForBusiness(bakery).map(({ branch, slug }) => (
                      <option key={slug} value={slug}>
                        {branch.city}
                      </option>
                    ))}
                  </select>
                </div>
              </fieldset>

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
                    className={cn(fieldClass, 'h-12 cursor-pointer', errors.date && 'border-flame/60')}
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
                    onChange={(event) => update('window', event.target.value as CheckoutForm['window'])}
                    className={cn(fieldClass, 'h-12')}
                  >
                    {Object.entries(windows).map(([value, label]) => (
                      <option
                        key={value}
                        value={value}
                        disabled={
                          form.date === todayISO &&
                          lagosNowMinutes() >=
                            windowEndMinutes[value as CheckoutForm['window']]
                        }
                      >
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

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
                    onChange={(event) => update('address', event.target.value)}
                    aria-invalid={Boolean(errors.address)}
                    aria-describedby={errors.address ? 'address-error' : undefined}
                    placeholder="Street, area, city"
                    className={cn(fieldClass, 'h-12', errors.address && 'border-flame/60')}
                  />
                  {errors.address && (
                    <p id="address-error" className="mt-1.5 text-xs text-flame">
                      {errors.address}
                    </p>
                  )}
                </div>
              )}

              <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border border-charcoal/15 bg-white p-4">
                <input
                  type="checkbox"
                  checked={form.wholesale}
                  onChange={(event) => update('wholesale', event.target.checked)}
                  className="mt-1 size-4 accent-accent"
                />
                <span>
                  <span className="block text-sm font-semibold text-charcoal">
                    This is a wholesale or bulk order
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-charcoal/50">
                    We will confirm quantities, pack options and pricing with you.
                  </span>
                </span>
              </label>

              {canPayByCard && (
                <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-2xl border border-accent/20 bg-accent/[0.03] p-4">
                  <input
                    type="checkbox"
                    checked={payByCard}
                    onChange={(event) => setPayByCard(event.target.checked)}
                    className="mt-1 size-4 accent-accent"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-charcoal">
                      Pay by card with Paystack
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-charcoal/50">
                      Card details are handled by Paystack. Your payment is verified on our server
                      before the order is marked as paid.
                    </span>
                  </span>
                </label>
              )}

              <div className="mt-6">
                <label htmlFor="notes" className="text-sm font-medium text-charcoal">
                  Notes <span className="font-normal text-charcoal/40">(optional)</span>
                </label>
                <textarea
                  id="notes"
                  value={form.notes}
                  onChange={(event) => update('notes', event.target.value)}
                  maxLength={500}
                  placeholder="Preferred pickup time, pack sizes, or anything else we should know."
                  className={cn(fieldClass, 'min-h-28 py-3')}
                />
              </div>

              <div className="mt-6">
                <TurnstileWidget onToken={onToken} />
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
              {formError && (
                <p role="alert" className="mt-4 text-sm text-flame">
                  {formError}
                </p>
              )}
              <Button
                type="submit"
                variant="wine"
                size="lg"
                disabled={!selectedRegion}
                className="mt-6 w-full"
              >
                Continue
                <ArrowRight className="size-4" aria-hidden />
              </Button>
              <p className="mt-3 text-center text-[11px] leading-relaxed text-charcoal/40">
                Continue to select your region, then submit to open WhatsApp with your order
                details. Price-on-request items are enquiry lines only and cannot be paid for
                by card on this site.
              </p>
            </form>
          )}

          <aside className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-soft lg:sticky lg:top-28">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold tracking-tight text-charcoal">
                Order summary
              </h2>
              <Link
                to={bakeryHref('/cart')}
                className="text-xs font-semibold text-wine hover:underline"
              >
                Edit cart
              </Link>
            </div>

            <ul className="mt-5 space-y-3">
              {items.map(({ line, product }) => (
                <li key={line.productId} className="flex items-center gap-3">
                  <ProductThumb product={product} className="h-14 w-12 shrink-0" sizes="48px" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-charcoal">{product.name}</p>
                    <p className="text-xs text-charcoal/45">Qty {line.quantity}</p>
                  </div>
                  <p className="shrink-0 text-xs font-semibold text-charcoal/60">
                    {priceLabel(product.price)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex items-center justify-between border-t border-charcoal/10 pt-4 text-sm">
              <span className="text-charcoal/55">Subtotal ({count} items)</span>
              <span className="font-semibold text-charcoal">
                {hasOnRequest ? 'On request' : formatNaira(knownSubtotal)}
              </span>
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

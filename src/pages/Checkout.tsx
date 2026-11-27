import { useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  ShoppingBag,
  Store,
  Truck,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { ProductThumb } from '@/components/product/ProductThumb'
import { Button, ButtonAnchor, ButtonLink } from '@/components/ui/Button'
import { products } from '@/data/products'
import { site, waLink } from '@/data/site'
import { usePageTitle } from '@/hooks/usePageTitle'
import { formatNaira, priceLabel } from '@/lib/format'
import { useCartStore } from '@/store/cart'
import { cn } from '@/lib/utils'

interface CheckoutForm {
  name: string
  phone: string
  email: string
  method: 'pickup' | 'delivery'
  notes: string
}

type FormErrors = Partial<Record<'name' | 'phone' | 'email', string>>

const fieldClass =
  'mt-1.5 w-full rounded-xl border border-ink/10 bg-mist/40 px-4 text-sm text-ink placeholder:text-ink/30 focus:border-royal-600/30 focus:bg-white focus:outline-none focus:ring-2 focus:ring-aqua/50'

export default function Checkout() {
  usePageTitle(`Checkout · ${site.name}`)
  const lines = useCartStore((state) => state.lines)

  const [form, setForm] = useState<CheckoutForm>({
    name: '',
    phone: '',
    email: '',
    method: 'pickup',
    notes: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitted, setSubmitted] = useState(false)
  const [waHref, setWaHref] = useState('')

  const items = lines.flatMap((line) => {
    const product = products.find((item) => item.id === line.productId)
    return product ? [{ line, product }] : []
  })

  const count = items.reduce((total, item) => total + item.line.quantity, 0)
  const hasOnRequest = items.some((item) => item.product.price === 0)
  const knownSubtotal = items.reduce(
    (total, item) =>
      total +
      (item.product.price > 0 ? item.product.price * item.line.quantity : 0),
    0,
  )

  if (items.length === 0) {
    return (
      <section className="bg-mist">
        <div className="container-x flex min-h-[65svh] items-center justify-center py-20">
          <div className="max-w-md text-center">
            <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-royal-600/10 text-royal-700">
              <ShoppingBag className="size-7" aria-hidden />
            </span>
            <p className="eyebrow mt-6 justify-center">Checkout</p>
            <h1 className="mt-3 font-display text-[clamp(2rem,4vw,2.8rem)] font-semibold tracking-[-0.03em] text-ink">
              Your cart is empty.
            </h1>
            <p className="mt-3 text-base leading-relaxed text-ink/55">
              Add a few favourites to your cart before heading to checkout.
            </p>
            <ButtonLink to="/shop" size="lg" className="mt-7">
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
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const itemLines = items
      .map(({ line, product }) => `- ${product.name} x${line.quantity}`)
      .join('\n')
    const fulfilment =
      form.method === 'pickup' ? 'Pickup at the bakery' : 'Please advise on delivery'

    const message = [
      'Hello Gezeora, I would like to place an order.',
      '',
      `Name: ${form.name.trim()}`,
      `Phone: ${form.phone.trim()}`,
      form.email.trim() ? `Email: ${form.email.trim()}` : null,
      `Fulfilment: ${fulfilment}`,
      form.notes.trim() ? `Notes: ${form.notes.trim()}` : null,
      '',
      'Items:',
      itemLines,
      '',
      'Please confirm availability, pack sizes and pricing.',
    ]
      .filter((line): line is string => line !== null)
      .join('\n')

    const href = waLink(message)
    setWaHref(href)
    setSubmitted(true)
    window.open(href, '_blank', 'noopener,noreferrer')
  }

  return (
    <section className="bg-mist">
      <div className="container-x py-10 sm:py-14">
        <nav aria-label="Breadcrumb" className="text-xs text-ink/45">
          <ol className="flex items-center gap-2">
            <li>
              <Link to="/" className="transition-colors hover:text-ink">
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link to="/cart" className="transition-colors hover:text-ink">
                Cart
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="font-medium text-ink/70">
              Checkout
            </li>
          </ol>
        </nav>

        <div className="mt-6 max-w-2xl">
          <p className="eyebrow">Checkout</p>
          <h1 className="mt-3 text-[clamp(2.1rem,4vw,3.2rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink">
            Almost there.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink/60">
            Share your details and send the order to our team on WhatsApp. We will
            confirm availability, pack sizes and pricing before anything is prepared.
          </p>
        </div>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.35fr_0.85fr]">
          {submitted ? (
            <div
              role="status"
              className="rounded-3xl border border-royal-600/15 bg-white p-8 text-center shadow-soft sm:p-10"
            >
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-royal-600/10 text-royal-700">
                <CheckCircle2 className="size-8" aria-hidden />
              </span>
              <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight text-ink">
                Your order message is ready.
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink/55">
                We opened WhatsApp with your details and items. Send the message and our
                team will confirm availability, pack sizes and pricing.
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <ButtonAnchor
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  size="lg"
                >
                  <MessageCircle className="size-4" aria-hidden />
                  Open WhatsApp again
                </ButtonAnchor>
                <ButtonLink to="/shop" variant="secondary" size="lg">
                  Continue shopping
                </ButtonLink>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-ink/40">
                If WhatsApp did not open, use the button above. Your cart is still saved
                in this browser.
              </p>
              <Link
                to="/cart"
                className="mt-4 inline-block text-xs font-semibold text-royal-700 hover:underline"
              >
                Back to cart
              </Link>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-3xl border border-ink/5 bg-white p-6 shadow-soft sm:p-8"
            >
              <h2 className="font-display text-xl font-semibold tracking-tight text-ink">
                Your details
              </h2>
              <p className="mt-1 text-sm text-ink/50">
                We use these details only to confirm your order.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="name" className="text-sm font-medium text-ink">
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
                  <label htmlFor="phone" className="text-sm font-medium text-ink">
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
                  <label htmlFor="email" className="text-sm font-medium text-ink">
                    Email <span className="font-normal text-ink/40">(optional)</span>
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
                <legend className="text-sm font-medium text-ink">
                  How would you like to receive your order?
                </legend>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <label
                    className={cn(
                      'flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors',
                      form.method === 'pickup'
                        ? 'border-royal-600 bg-royal-50/60'
                        : 'border-ink/10 bg-white hover:border-royal-600/25',
                    )}
                  >
                    <input
                      type="radio"
                      name="method"
                      value="pickup"
                      checked={form.method === 'pickup'}
                      onChange={() => update('method', 'pickup')}
                      className="mt-1 accent-royal-600"
                    />
                    <span>
                      <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                        <Store className="size-4 text-royal-600" aria-hidden />
                        Pickup at the bakery
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-ink/50">
                        23 Gbiaye Street, off Marine Gate, Warri.
                      </span>
                    </span>
                  </label>

                  <label
                    className={cn(
                      'flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors',
                      form.method === 'delivery'
                        ? 'border-royal-600 bg-royal-50/60'
                        : 'border-ink/10 bg-white hover:border-royal-600/25',
                    )}
                  >
                    <input
                      type="radio"
                      name="method"
                      value="delivery"
                      checked={form.method === 'delivery'}
                      onChange={() => update('method', 'delivery')}
                      className="mt-1 accent-royal-600"
                    />
                    <span>
                      <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                        <Truck className="size-4 text-royal-600" aria-hidden />
                        Ask about delivery
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-ink/50">
                        We will confirm whether delivery is available for your area.
                      </span>
                    </span>
                  </label>
                </div>
              </fieldset>

              <div className="mt-6">
                <label htmlFor="notes" className="text-sm font-medium text-ink">
                  Notes <span className="font-normal text-ink/40">(optional)</span>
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

              <Button type="submit" size="lg" className="mt-6 w-full">
                <MessageCircle className="size-4" aria-hidden />
                Send order on WhatsApp
              </Button>
              <p className="mt-3 text-center text-[11px] leading-relaxed text-ink/40">
                Submitting opens WhatsApp with your order details. No payment is taken on
                this site.
              </p>
            </form>
          )}

          <aside className="rounded-3xl border border-ink/5 bg-white p-6 shadow-soft lg:sticky lg:top-28">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold tracking-tight text-ink">
                Order summary
              </h2>
              <Link
                to="/cart"
                className="text-xs font-semibold text-royal-700 hover:underline"
              >
                Edit cart
              </Link>
            </div>

            <ul className="mt-5 space-y-3">
              {items.map(({ line, product }) => (
                <li key={line.productId} className="flex items-center gap-3">
                  <ProductThumb product={product} className="h-14 w-12 shrink-0" sizes="48px" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{product.name}</p>
                    <p className="text-xs text-ink/45">Qty {line.quantity}</p>
                  </div>
                  <p className="shrink-0 text-xs font-semibold text-ink/60">
                    {priceLabel(product.price)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex items-center justify-between border-t border-ink/5 pt-4 text-sm">
              <span className="text-ink/55">Subtotal ({count} items)</span>
              <span className="font-semibold text-ink">
                {hasOnRequest ? 'On request' : formatNaira(knownSubtotal)}
              </span>
            </div>

            <p className="mt-4 rounded-2xl bg-mist px-4 py-3 text-xs leading-relaxed text-ink/55">
              Prices are confirmed on WhatsApp before your order is prepared.
            </p>
          </aside>
        </div>
      </div>
    </section>
  )
}

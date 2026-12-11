import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'
import { Button } from '@/components/ui/Button'
import { formatNaira } from '@/lib/format'
import {
  RiceAdminAccessError,
  createRiceOrder,
  createRiceProduct,
  fetchRiceEnquiries,
  fetchRiceOrders,
  fetchRiceProducts,
  fetchRiceStats,
  riceEnquiryStatuses,
  riceOrderStatuses,
  ricePaymentMethods,
  ricePaymentStatuses,
  riceStockStatuses,
  updateRiceEnquiry,
  updateRiceOrder,
  updateRiceProduct,
  type ManualRiceOrderInput,
  type RiceEnquiry,
  type RiceEnquiryStatus,
  type RiceOrder,
  type RiceOrderStatus,
  type RicePaymentMethod,
  type RicePaymentStatus,
  type RiceProduct,
  type RiceStats,
  type RiceStockStatus,
} from '@/lib/rice-admin'
import { useSeo } from '@/hooks/useSeo'
import { cn } from '@/lib/utils'

const TOKEN_KEY = 'gezeora.rice-admin.token'

type Tab = 'overview' | 'orders' | 'enquiries' | 'products'
type Preset = 'today' | 'week' | 'month' | 'custom'

const fieldClass =
  'mt-1.5 w-full rounded-xl border border-ink/10 bg-white px-3.5 text-sm text-ink placeholder:text-ink/30 focus:border-royal-600/30 focus:outline-none focus:ring-2 focus:ring-aqua/50'

const statusStyles: Record<RiceOrderStatus, string> = {
  new: 'bg-royal-50 text-royal-700 ring-royal-600/15',
  contacted: 'bg-sky-50 text-sky-700 ring-sky-600/15',
  quoted: 'bg-amber-50 text-amber-700 ring-amber-600/15',
  confirmed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
  ready_for_collection: 'bg-sky-50 text-sky-700 ring-sky-600/15',
  out_for_delivery: 'bg-amber-50 text-amber-700 ring-amber-600/15',
  completed: 'bg-ink-50 text-ink/65 ring-ink/10',
  cancelled: 'bg-flame/10 text-flame ring-flame/15',
}

const orderStatusLabels = new Map(riceOrderStatuses.map((s) => [s.value, s.label]))
const enquiryStatusLabels = new Map(riceEnquiryStatuses.map((s) => [s.value, s.label]))

function watToday(): Date {
  const now = new Date(Date.now() + 60 * 60 * 1000)
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
}

function dateStr(date: Date): string {
  return date.toISOString().slice(0, 10)
}

function addDays(date: Date, days: number): Date {
  const copy = new Date(date)
  copy.setUTCDate(copy.getUTCDate() + days)
  return copy
}

function presetRange(preset: Exclude<Preset, 'custom'>): { from: string; to: string } {
  const today = watToday()
  if (preset === 'today') return { from: dateStr(today), to: dateStr(addDays(today, 1)) }
  if (preset === 'week') {
    const mondayOffset = (today.getUTCDay() + 6) % 7
    const from = addDays(today, -mondayOffset)
    return { from: dateStr(from), to: dateStr(addDays(from, 7)) }
  }
  const from = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1))
  const to = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 1))
  return { from: dateStr(from), to: dateStr(to) }
}

function readToken(): string {
  try {
    return window.sessionStorage.getItem(TOKEN_KEY) ?? ''
  } catch {
    return ''
  }
}

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Lagos',
  }).format(date)
}

function formatDay(value: string): string {
  const date = new Date(`${value}T12:00:00Z`)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-NG', { weekday: 'short', day: 'numeric', month: 'short' }).format(date)
}

function csvCell(value: unknown): string {
  let text = String(value ?? '')
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}

function StatusPill({ status }: { status: RiceOrderStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ring-1 ring-inset',
        statusStyles[status] ?? statusStyles.new,
      )}
    >
      {orderStatusLabels.get(status) ?? status}
    </span>
  )
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-ink/5 bg-white p-4 shadow-soft">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40">{label}</p>
      <p className="mt-2 font-display text-xl font-semibold tracking-tight text-ink">{value}</p>
      <p className="mt-0.5 text-[11px] text-ink/45">{hint}</p>
    </div>
  )
}

interface OrderDraft {
  status: RiceOrderStatus
  paymentStatus: RicePaymentStatus
  paymentMethod: string
  amountPaidNaira: string
  internalNote: string
  prices: Record<string, string>
}

function makeOrderDraft(order: RiceOrder): OrderDraft {
  return {
    status: order.status,
    paymentStatus: (['unpaid', 'part_paid', 'paid'].includes(order.paymentStatus)
      ? order.paymentStatus
      : 'unpaid') as RicePaymentStatus,
    paymentMethod: order.paymentMethod ?? '',
    amountPaidNaira: order.amountPaidKobo === null ? '' : String(order.amountPaidKobo / 100),
    internalNote: order.internalNote,
    prices: Object.fromEntries(
      order.lines.map((line) => [
        line.id,
        line.unitPriceKobo === null ? '' : String(line.unitPriceKobo / 100),
      ]),
    ),
  }
}

interface EnquiryDraft {
  status: RiceEnquiryStatus
  internalNote: string
  convertedOrderReference: string
}

function makeEnquiryDraft(enquiry: RiceEnquiry): EnquiryDraft {
  return {
    status: enquiry.status,
    internalNote: enquiry.internalNote,
    convertedOrderReference: enquiry.convertedOrderReference ?? '',
  }
}

interface ProductDraft {
  brand: string
  name: string
  bagSizeLabel: string
  bagSizeKg: string
  priceNaira: string
  stockStatus: RiceStockStatus
  stockQtyBags: string
  active: boolean
}

function makeProductDraft(product: RiceProduct): ProductDraft {
  return {
    brand: product.brand,
    name: product.name,
    bagSizeLabel: product.bagSizeLabel ?? '',
    bagSizeKg: product.bagSizeKg === null ? '' : String(product.bagSizeKg),
    priceNaira: product.priceKobo === null ? '' : String(product.priceKobo / 100),
    stockStatus: (['unknown', 'in_stock', 'low', 'out_of_stock'].includes(product.stockStatus)
      ? product.stockStatus
      : 'unknown') as RiceStockStatus,
    stockQtyBags: product.stockQtyBags === null ? '' : String(product.stockQtyBags),
    active: product.active,
  }
}

interface ManualLineDraft {
  productName: string
  bagSizeLabel: string
  quantity: string
  unitPriceNaira: string
}

function AdminHeader({ onLogout }: { onLogout?: () => void }) {
  return (
    <header className="border-b border-white/10 bg-ink text-white">
      <div className="container-x flex min-h-16 flex-wrap items-center justify-between gap-3 py-3">
        <div className="flex items-center gap-3">
          <Logo className="border-white/10 bg-white px-2.5 py-1.5" imgClassName="h-7 sm:h-7" />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-aqua">Rice Depot Warri</p>
            <p className="text-sm font-semibold">Order manager</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/businesses/rice-wholesale-warri"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-white/65 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            Back to site
          </Link>
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-2 text-xs font-semibold text-white/80 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white"
            >
              <LogOut className="size-3.5" aria-hidden />
              Log out
            </button>
          )}
        </div>
      </div>
    </header>
  )
}

export default function RiceAdmin() {
  useSeo({
    title: 'Rice Depot manager · Gezeora',
    description: 'Private Rice Depot Warri order management.',
  })

  useEffect(() => {
    const existing = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]')
    const previous = existing?.getAttribute('content')
    const meta = existing ?? document.createElement('meta')
    meta.setAttribute('name', 'robots')
    meta.setAttribute('content', 'noindex, nofollow')
    if (!existing) document.head.appendChild(meta)
    return () => {
      if (existing) {
        if (previous) existing.setAttribute('content', previous)
        else existing.removeAttribute('content')
      } else {
        meta.remove()
      }
    }
  }, [])

  const initialRange = useMemo(() => presetRange('month'), [])
  const [token, setToken] = useState(readToken)
  const [tokenInput, setTokenInput] = useState('')
  const [showToken, setShowToken] = useState(false)
  const [authError, setAuthError] = useState('')
  const [tab, setTab] = useState<Tab>('overview')
  const [preset, setPreset] = useState<Preset>('month')
  const [fromDate, setFromDate] = useState(initialRange.from)
  const [toDate, setToDate] = useState(initialRange.to)
  const [query, setQuery] = useState('')
  const [orderStatusFilter, setOrderStatusFilter] = useState('all')
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState('all')
  const [orders, setOrders] = useState<RiceOrder[]>([])
  const [enquiries, setEnquiries] = useState<RiceEnquiry[]>([])
  const [products, setProducts] = useState<RiceProduct[]>([])
  const [stats, setStats] = useState<RiceStats | null>(null)
  const [orderDrafts, setOrderDrafts] = useState<Record<string, OrderDraft>>({})
  const [enquiryDrafts, setEnquiryDrafts] = useState<Record<string, EnquiryDraft>>({})
  const [productDrafts, setProductDrafts] = useState<Record<string, ProductDraft>>({})
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [savingReference, setSavingReference] = useState<string | null>(null)
  const [showManual, setShowManual] = useState(false)
  const [manual, setManual] = useState({
    customerBusinessName: '',
    customerName: '',
    phone: '',
    email: '',
    fulfilment: 'collection' as 'collection' | 'delivery',
    deliveryLocation: '',
    requirements: '',
    notes: '',
    status: 'confirmed' as RiceOrderStatus,
    paymentStatus: 'unpaid' as RicePaymentStatus,
    paymentMethod: '' as string,
    amountPaidNaira: '',
  })
  const [manualLines, setManualLines] = useState<ManualLineDraft[]>([
    { productName: '', bagSizeLabel: '', quantity: '1', unitPriceNaira: '' },
  ])
  const [newProduct, setNewProduct] = useState({
    brand: '',
    name: '',
    bagSizeLabel: '',
    bagSizeKg: '',
    priceNaira: '',
    stockStatus: 'unknown' as RiceStockStatus,
    stockQtyBags: '',
  })

  const logout = useCallback((message = '') => {
    try {
      window.sessionStorage.removeItem(TOKEN_KEY)
    } catch {
      // storage unavailable: still clear in-memory state below
    }
    setToken('')
    setOrders([])
    setEnquiries([])
    setProducts([])
    setStats(null)
    setOrderDrafts({})
    setEnquiryDrafts({})
    setProductDrafts({})
    setLoadError('')
    setAuthError(message)
  }, [])

  const handleFetchError = useCallback(
    (error: unknown, fallback: string) => {
      if (error instanceof RiceAdminAccessError && error.status === 401) {
        logout(error.message)
        return
      }
      setLoadError(error instanceof Error ? error.message : fallback)
    },
    [logout],
  )

  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    setLoading(true)
    setLoadError('')
    fetchRiceOrders(
      token,
      { from: fromDate, to: toDate, status: orderStatusFilter, q: query },
      controller.signal,
    )
      .then((data) => {
        setOrders(data)
        setOrderDrafts(Object.fromEntries(data.map((order) => [order.reference, makeOrderDraft(order)])))
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) handleFetchError(error, 'Could not load rice orders.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [token, fromDate, toDate, orderStatusFilter, query, refreshKey, handleFetchError])

  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    fetchRiceEnquiries(
      token,
      { from: fromDate, to: toDate, status: enquiryStatusFilter, q: query },
      controller.signal,
    )
      .then((data) => {
        setEnquiries(data)
        setEnquiryDrafts(
          Object.fromEntries(data.map((enquiry) => [enquiry.reference, makeEnquiryDraft(enquiry)])),
        )
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) handleFetchError(error, 'Could not load enquiries.')
      })
    return () => controller.abort()
  }, [token, fromDate, toDate, enquiryStatusFilter, query, refreshKey, handleFetchError])

  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    fetchRiceStats(token, { from: fromDate, to: toDate }, controller.signal)
      .then(setStats)
      .catch((error: unknown) => {
        if (!controller.signal.aborted) handleFetchError(error, 'Could not load sales summary.')
      })
    return () => controller.abort()
  }, [token, fromDate, toDate, refreshKey, handleFetchError])

  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    fetchRiceProducts(token, controller.signal)
      .then((data) => {
        setProducts(data)
        setProductDrafts(Object.fromEntries(data.map((product) => [product.id, makeProductDraft(product)])))
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) handleFetchError(error, 'Could not load the catalogue.')
      })
    return () => controller.abort()
  }, [token, refreshKey, handleFetchError])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 4500)
    return () => window.clearTimeout(timer)
  }, [notice])

  const handleLogin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextToken = tokenInput.trim()
    if (!nextToken) {
      setAuthError('Enter the rice admin token to continue.')
      return
    }
    try {
      window.sessionStorage.setItem(TOKEN_KEY, nextToken)
    } catch {
      setAuthError('This browser could not store the rice admin token.')
      return
    }
    setAuthError('')
    setToken(nextToken)
    setTokenInput('')
  }

  const applyPreset = (value: Exclude<Preset, 'custom'>) => {
    setPreset(value)
    const range = presetRange(value)
    setFromDate(range.from)
    setToDate(range.to)
  }

  const refresh = () => setRefreshKey((value) => value + 1)

  const draftFor = (order: RiceOrder): OrderDraft =>
    orderDrafts[order.reference] ?? makeOrderDraft(order)

  const updateOrderDraft = (order: RiceOrder, update: (current: OrderDraft) => OrderDraft) => {
    setOrderDrafts((previous) => {
      const current = previous[order.reference] ?? makeOrderDraft(order)
      return { ...previous, [order.reference]: update(current) }
    })
  }

  const draftLinePrice = (order: RiceOrder, lineId: string): number | null => {
    const raw = draftFor(order).prices[lineId] ?? ''
    if (!raw.trim()) return null
    const amount = Number(raw)
    return Number.isFinite(amount) && amount >= 0 ? amount : null
  }

  const handleSaveOrder = async (order: RiceOrder) => {
    const draft = draftFor(order)
    const prices: Array<{ lineId: string; unitPriceNaira: number | null }> = []
    for (const line of order.lines) {
      const raw = draft.prices[line.id] ?? ''
      if (!raw.trim()) {
        prices.push({ lineId: line.id, unitPriceNaira: null })
        continue
      }
      const amount = Number(raw)
      if (!Number.isFinite(amount) || amount < 0 || amount > 100_000_000) {
        setActionError(`Enter a valid price for ${line.productName}.`)
        return
      }
      prices.push({ lineId: line.id, unitPriceNaira: amount })
    }
    let amountPaidKobo: number | null = null
    if (draft.amountPaidNaira.trim()) {
      const amount = Number(draft.amountPaidNaira)
      if (!Number.isFinite(amount) || amount < 0) {
        setActionError('Enter a valid amount paid.')
        return
      }
      amountPaidKobo = Math.round(amount * 100)
    }
    setSavingReference(order.reference)
    setActionError('')
    try {
      await updateRiceOrder(token, {
        reference: order.reference,
        status: draft.status,
        paymentStatus: draft.paymentStatus,
        paymentMethod: draft.paymentMethod ? (draft.paymentMethod as RicePaymentMethod) : null,
        amountPaidKobo,
        internalNote: draft.internalNote,
        prices,
      })
      setNotice(`${order.reference} saved.`)
      refresh()
    } catch (error) {
      if (error instanceof RiceAdminAccessError && error.status === 401) {
        logout(error.message)
        return
      }
      setActionError(error instanceof Error ? error.message : 'Could not save this order.')
    } finally {
      setSavingReference(null)
    }
  }

  const enquiryDraftFor = (enquiry: RiceEnquiry): EnquiryDraft =>
    enquiryDrafts[enquiry.reference] ?? makeEnquiryDraft(enquiry)

  const handleSaveEnquiry = async (enquiry: RiceEnquiry) => {
    const draft = enquiryDraftFor(enquiry)
    setSavingReference(enquiry.reference)
    setActionError('')
    try {
      await updateRiceEnquiry(token, {
        reference: enquiry.reference,
        status: draft.status,
        internalNote: draft.internalNote,
        convertedOrderReference: draft.convertedOrderReference.trim() || null,
      })
      setNotice(`${enquiry.reference} saved.`)
      refresh()
    } catch (error) {
      if (error instanceof RiceAdminAccessError && error.status === 401) {
        logout(error.message)
        return
      }
      setActionError(error instanceof Error ? error.message : 'Could not save this enquiry.')
    } finally {
      setSavingReference(null)
    }
  }

  const productDraftFor = (product: RiceProduct): ProductDraft =>
    productDrafts[product.id] ?? makeProductDraft(product)

  const handleSaveProduct = async (product: RiceProduct) => {
    const draft = productDraftFor(product)
    setSavingReference(product.id)
    setActionError('')
    try {
      await updateRiceProduct(token, {
        id: product.id,
        brand: draft.brand.trim() || product.brand,
        name: draft.name.trim() || product.name,
        bagSizeLabel: draft.bagSizeLabel.trim() || null,
        bagSizeKg: draft.bagSizeKg.trim() ? Number(draft.bagSizeKg) : null,
        priceNaira: draft.priceNaira.trim() ? Number(draft.priceNaira) : null,
        stockStatus: draft.stockStatus,
        stockQtyBags: draft.stockQtyBags.trim() ? Number(draft.stockQtyBags) : null,
        active: draft.active,
      })
      setNotice(`${product.name} saved.`)
      refresh()
    } catch (error) {
      if (error instanceof RiceAdminAccessError && error.status === 401) {
        logout(error.message)
        return
      }
      setActionError(error instanceof Error ? error.message : 'Could not save this product.')
    } finally {
      setSavingReference(null)
    }
  }

  const handleCreateProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setActionError('')
    try {
      const id = await createRiceProduct(token, {
        brand: newProduct.brand.trim(),
        name: newProduct.name.trim(),
        bagSizeLabel: newProduct.bagSizeLabel.trim() || null,
        bagSizeKg: newProduct.bagSizeKg.trim() ? Number(newProduct.bagSizeKg) : null,
        priceNaira: newProduct.priceNaira.trim() ? Number(newProduct.priceNaira) : null,
        stockStatus: newProduct.stockStatus,
        stockQtyBags: newProduct.stockQtyBags.trim() ? Number(newProduct.stockQtyBags) : null,
      })
      setNotice(`Product ${id} added.`)
      setNewProduct({
        brand: '',
        name: '',
        bagSizeLabel: '',
        bagSizeKg: '',
        priceNaira: '',
        stockStatus: 'unknown',
        stockQtyBags: '',
      })
      refresh()
    } catch (error) {
      if (error instanceof RiceAdminAccessError && error.status === 401) {
        logout(error.message)
        return
      }
      setActionError(error instanceof Error ? error.message : 'Could not add this product.')
    }
  }

  const handleCreateManualOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setActionError('')
    const lines: ManualRiceOrderInput['lines'] = []
    for (const line of manualLines) {
      const quantity = Number(line.quantity)
      if (!line.productName.trim() || !Number.isInteger(quantity) || quantity < 1 || quantity > 10_000) {
        setActionError('Each manual line needs a product and a quantity between 1 and 10000 bags.')
        return
      }
      lines.push({
        productName: line.productName.trim(),
        bagSizeLabel: line.bagSizeLabel.trim() || null,
        quantity,
        unitPriceNaira: line.unitPriceNaira.trim() ? Number(line.unitPriceNaira) : null,
      })
    }
    try {
      const reference = await createRiceOrder(token, {
        customerBusinessName: manual.customerBusinessName.trim() || undefined,
        customerName: manual.customerName.trim(),
        phone: manual.phone.trim(),
        email: manual.email.trim() || undefined,
        fulfilment: manual.fulfilment,
        deliveryLocation: manual.fulfilment === 'delivery' ? manual.deliveryLocation.trim() : undefined,
        requirements: manual.requirements.trim() || undefined,
        notes: manual.notes.trim() || undefined,
        status: manual.status,
        paymentStatus: manual.paymentStatus,
        paymentMethod: manual.paymentMethod ? (manual.paymentMethod as RicePaymentMethod) : null,
        amountPaidKobo: manual.amountPaidNaira.trim()
          ? Math.round(Number(manual.amountPaidNaira) * 100)
          : null,
        lines,
      })
      setNotice(`Manual order ${reference} saved.`)
      setShowManual(false)
      setManual({
        customerBusinessName: '',
        customerName: '',
        phone: '',
        email: '',
        fulfilment: 'collection',
        deliveryLocation: '',
        requirements: '',
        notes: '',
        status: 'confirmed',
        paymentStatus: 'unpaid',
        paymentMethod: '',
        amountPaidNaira: '',
      })
      setManualLines([{ productName: '', bagSizeLabel: '', quantity: '1', unitPriceNaira: '' }])
      refresh()
    } catch (error) {
      if (error instanceof RiceAdminAccessError && error.status === 401) {
        logout(error.message)
        return
      }
      setActionError(error instanceof Error ? error.message : 'Could not save the manual order.')
    }
  }

  const downloadCsv = () => {
    if (orders.length === 0) {
      setActionError('There are no orders to export.')
      return
    }
    const header = [
      'Reference',
      'Created',
      'Source',
      'Customer business',
      'Customer',
      'Phone',
      'Email',
      'Status',
      'Payment status',
      'Payment method',
      'Amount paid (NGN)',
      'Product',
      'Bag size',
      'Quantity',
      'Unit price (NGN)',
      'Line total (NGN)',
      'Order total (NGN)',
      'Requirements',
      'Notes',
    ]
    const rows: string[][] = [header]
    for (const order of orders) {
      const base = [
        order.reference,
        formatDate(order.createdAt),
        order.source === 'manual' ? 'Manual' : 'Website quote',
        order.customerBusinessName ?? '',
        order.customerName,
        order.phone,
        order.email ?? '',
        orderStatusLabels.get(order.status) ?? order.status,
        order.paymentStatus,
        order.paymentMethod ?? '',
        order.amountPaidKobo === null ? '' : String(order.amountPaidKobo / 100),
      ]
      const end = [
        order.totalKobo === null ? '' : String(order.totalKobo / 100),
        order.requirements ?? '',
        order.internalNote,
      ]
      if (order.lines.length === 0) {
        rows.push([...base, '', '', '', '', '', ...end])
        continue
      }
      for (const line of order.lines) {
        rows.push([
          ...base,
          line.productName,
          line.bagSizeLabel ?? '',
          String(line.quantity),
          line.unitPriceKobo === null ? '' : String(line.unitPriceKobo / 100),
          line.lineTotalKobo === null ? '' : String(line.lineTotalKobo / 100),
          ...end,
        ])
      }
    }
    const csv = rows.map((row) => row.map(csvCell).join(',')).join('\r\n')
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `rice-depot-orders-${fromDate}-${toDate}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  if (!token) {
    return (
      <div className="min-h-svh bg-mist">
        <AdminHeader />
        <main className="container-x flex min-h-[calc(100svh-4rem)] items-center justify-center py-12">
          <form
            onSubmit={handleLogin}
            className="w-full max-w-md rounded-3xl border border-ink/5 bg-white p-6 shadow-lifted sm:p-8"
          >
            <span className="grid size-14 place-items-center rounded-2xl bg-royal-50 text-royal-700">
              <ShieldCheck className="size-6" aria-hidden />
            </span>
            <p className="eyebrow mt-5">Protected access</p>
            <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink">
              Rice Depot sign in
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink/55">
              Enter the rice admin token configured in Cloudflare. It is kept in this browser tab only and
              only unlocks Rice Depot data.
            </p>
            <label htmlFor="rice-admin-token" className="mt-6 block text-sm font-medium text-ink">
              Rice admin token
            </label>
            <div className="relative">
              <input
                id="rice-admin-token"
                type={showToken ? 'text' : 'password'}
                value={tokenInput}
                onChange={(event) => setTokenInput(event.target.value)}
                autoComplete="current-password"
                autoFocus
                placeholder="Paste RICE_ADMIN_TOKEN"
                className={cn(fieldClass, 'h-12 pr-12 font-mono text-xs')}
              />
              <button
                type="button"
                onClick={() => setShowToken((value) => !value)}
                aria-label={showToken ? 'Hide rice admin token' : 'Show rice admin token'}
                className="absolute right-1.5 top-[calc(50%+3px)] grid size-9 -translate-y-1/2 place-items-center rounded-lg text-ink/40 transition-colors hover:bg-ink/5 hover:text-ink"
              >
                {showToken ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
              </button>
            </div>
            {authError && (
              <p role="alert" className="mt-3 text-sm text-flame">
                {authError}
              </p>
            )}
            <Button type="submit" size="lg" className="mt-6 w-full">
              Open rice manager
            </Button>
            <p className="mt-4 text-[11px] leading-relaxed text-ink/40">
              The token is never included in the page source or saved to local storage.
            </p>
          </form>
        </main>
      </div>
    )
  }

  const maxDayTotal = Math.max(1, ...(stats?.revenueByDay.map((day) => day.totalKobo) ?? [1]))

  return (
    <div className="min-h-svh bg-mist">
      <AdminHeader onLogout={() => logout()} />
      <main className="container-x py-8 sm:py-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Rice Depot Warri</p>
            <h1 className="mt-3 font-display text-[clamp(2rem,4vw,3rem)] font-semibold tracking-[-0.03em] text-ink">
              Manager
            </h1>
            <p className="mt-2 text-sm text-ink/55">
              Track rice sales and enquiries. This area only sees Rice Depot Warri data.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={refresh}>
              <RefreshCw className={cn('size-4', loading && 'animate-spin')} aria-hidden />
              Refresh
            </Button>
            <Button variant="secondary" size="sm" onClick={downloadCsv}>
              <Download className="size-4" aria-hidden />
              Export CSV
            </Button>
            <Button size="sm" onClick={() => setShowManual((value) => !value)}>
              <Plus className="size-4" aria-hidden />
              Manual order
            </Button>
          </div>
        </div>

        <div className="mt-6 grid gap-3 rounded-2xl border border-ink/5 bg-white p-4 shadow-soft">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Rice manager sections">
            {(
              [
                ['overview', 'Overview'],
                ['orders', 'Orders'],
                ['enquiries', 'Enquiries'],
                ['products', 'Catalogue'],
              ] as Array<[Tab, string]>
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={tab === value}
                onClick={() => setTab(value)}
                className={cn(
                  'min-h-11 rounded-full px-4 text-sm font-semibold transition-colors',
                  tab === value ? 'bg-ink text-white' : 'bg-mist text-ink/60 hover:text-ink',
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[0.9fr_1fr_1fr_1.2fr]">
            <div>
              <span className="text-xs font-semibold text-ink/60">Range</span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {(
                  [
                    ['today', 'Today'],
                    ['week', 'This week'],
                    ['month', 'This month'],
                    ['custom', 'Custom'],
                  ] as Array<[Preset, string]>
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => value !== 'custom' && applyPreset(value)}
                    className={cn(
                      'min-h-11 rounded-full px-3 text-xs font-semibold',
                      preset === value ? 'bg-royal-600 text-white' : 'bg-mist text-ink/60 hover:text-ink',
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="rice-from" className="text-xs font-semibold text-ink/60">
                From
              </label>
              <input
                id="rice-from"
                type="date"
                value={fromDate}
                onChange={(event) => {
                  setPreset('custom')
                  setFromDate(event.target.value)
                }}
                className={cn(fieldClass, 'h-11')}
              />
            </div>
            <div>
              <label htmlFor="rice-to" className="text-xs font-semibold text-ink/60">
                To (exclusive)
              </label>
              <input
                id="rice-to"
                type="date"
                value={toDate}
                onChange={(event) => {
                  setPreset('custom')
                  setToDate(event.target.value)
                }}
                className={cn(fieldClass, 'h-11')}
              />
            </div>
            <div>
              <label htmlFor="rice-search" className="text-xs font-semibold text-ink/60">
                Search
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-[calc(50%+3px)] size-4 -translate-y-1/2 text-ink/35"
                  aria-hidden
                />
                <input
                  id="rice-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Reference, customer, phone or product"
                  className={cn(fieldClass, 'h-11 pl-9')}
                />
              </div>
            </div>
          </div>
          {tab === 'orders' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="rice-order-status" className="text-xs font-semibold text-ink/60">
                  Order status
                </label>
                <select
                  id="rice-order-status"
                  value={orderStatusFilter}
                  onChange={(event) => setOrderStatusFilter(event.target.value)}
                  className={cn(fieldClass, 'h-11')}
                >
                  <option value="all">All statuses</option>
                  {riceOrderStatuses.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="rice-payment-filter" className="text-xs font-semibold text-ink/60">
                  Payment (shown in list)
                </label>
                <p className="mt-2 text-xs text-ink/45">Use status + search to narrow orders; payment status is on each card.</p>
              </div>
            </div>
          )}
          {tab === 'enquiries' && (
            <div>
              <label htmlFor="rice-enquiry-status" className="text-xs font-semibold text-ink/60">
                Enquiry status
              </label>
              <select
                id="rice-enquiry-status"
                value={enquiryStatusFilter}
                onChange={(event) => setEnquiryStatusFilter(event.target.value)}
                className={cn(fieldClass, 'h-11 sm:max-w-xs')}
              >
                <option value="all">All statuses</option>
                {riceEnquiryStatuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {notice && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2 rounded-2xl border border-emerald-600/15 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span className="flex-1">{notice}</span>
          </div>
        )}
        {(loadError || actionError) && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-2xl border border-flame/15 bg-flame/[0.06] px-4 py-3 text-sm text-flame"
          >
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span className="flex-1">{loadError || actionError}</span>
            <button
              type="button"
              onClick={() => {
                setLoadError('')
                setActionError('')
              }}
              aria-label="Dismiss error"
              className="grid size-6 shrink-0 place-items-center rounded-full hover:bg-flame/10"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </div>
        )}

        {showManual && (
          <form
            onSubmit={handleCreateManualOrder}
            className="mt-4 rounded-3xl border border-ink/5 bg-white p-5 shadow-soft"
          >
            <h2 className="font-display text-lg font-semibold text-ink">Record a walk-in or phone sale</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="manual-business" className="text-xs font-semibold text-ink/60">Customer business</label>
                <input id="manual-business" value={manual.customerBusinessName} onChange={(e) => setManual({ ...manual, customerBusinessName: e.target.value })} className={cn(fieldClass, 'h-11')} placeholder="Optional" />
              </div>
              <div>
                <label htmlFor="manual-name" className="text-xs font-semibold text-ink/60">Customer name *</label>
                <input id="manual-name" required value={manual.customerName} onChange={(e) => setManual({ ...manual, customerName: e.target.value })} className={cn(fieldClass, 'h-11')} />
              </div>
              <div>
                <label htmlFor="manual-phone" className="text-xs font-semibold text-ink/60">Phone *</label>
                <input id="manual-phone" required type="tel" inputMode="tel" value={manual.phone} onChange={(e) => setManual({ ...manual, phone: e.target.value })} className={cn(fieldClass, 'h-11')} />
              </div>
              <div>
                <label htmlFor="manual-email" className="text-xs font-semibold text-ink/60">Email</label>
                <input id="manual-email" type="email" value={manual.email} onChange={(e) => setManual({ ...manual, email: e.target.value })} className={cn(fieldClass, 'h-11')} />
              </div>
              <div>
                <label htmlFor="manual-fulfilment" className="text-xs font-semibold text-ink/60">Fulfilment</label>
                <select id="manual-fulfilment" value={manual.fulfilment} onChange={(e) => setManual({ ...manual, fulfilment: e.target.value as 'collection' | 'delivery' })} className={cn(fieldClass, 'h-11')}>
                  <option value="collection">Collection</option>
                  <option value="delivery">Delivery</option>
                </select>
              </div>
              {manual.fulfilment === 'delivery' && (
                <div>
                  <label htmlFor="manual-location" className="text-xs font-semibold text-ink/60">Delivery location *</label>
                  <input id="manual-location" value={manual.deliveryLocation} onChange={(e) => setManual({ ...manual, deliveryLocation: e.target.value })} className={cn(fieldClass, 'h-11')} />
                </div>
              )}
              <div>
                <label htmlFor="manual-status" className="text-xs font-semibold text-ink/60">Order status</label>
                <select id="manual-status" value={manual.status} onChange={(e) => setManual({ ...manual, status: e.target.value as RiceOrderStatus })} className={cn(fieldClass, 'h-11')}>
                  {riceOrderStatuses.map((status) => (
                    <option key={status.value} value={status.value}>{status.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="manual-payment-status" className="text-xs font-semibold text-ink/60">Payment status</label>
                <select id="manual-payment-status" value={manual.paymentStatus} onChange={(e) => setManual({ ...manual, paymentStatus: e.target.value as RicePaymentStatus })} className={cn(fieldClass, 'h-11')}>
                  {ricePaymentStatuses.map((status) => (
                    <option key={status.value} value={status.value}>{status.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="manual-payment-method" className="text-xs font-semibold text-ink/60">Payment method</label>
                <select id="manual-payment-method" value={manual.paymentMethod} onChange={(e) => setManual({ ...manual, paymentMethod: e.target.value })} className={cn(fieldClass, 'h-11')}>
                  <option value="">Not recorded</option>
                  {ricePaymentMethods.map((method) => (
                    <option key={method.value} value={method.value}>{method.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="manual-amount-paid" className="text-xs font-semibold text-ink/60">Amount paid (₦)</label>
                <input id="manual-amount-paid" type="number" min={0} step="0.01" inputMode="decimal" value={manual.amountPaidNaira} onChange={(e) => setManual({ ...manual, amountPaidNaira: e.target.value })} className={cn(fieldClass, 'h-11')} />
              </div>
            </div>

            <p className="mt-5 text-xs font-semibold text-ink/60">Items (bags)</p>
            <div className="mt-2 space-y-2">
              {manualLines.map((line, index) => (
                <div key={index} className="grid gap-2 rounded-2xl bg-mist/70 p-3 sm:grid-cols-[1.4fr_1fr_0.7fr_1fr_auto]">
                  <input aria-label="Product name" value={line.productName} onChange={(e) => setManualLines(manualLines.map((current, i) => (i === index ? { ...current, productName: e.target.value } : current)))} placeholder="Product / brand *" className={cn(fieldClass, 'h-11')} />
                  <input aria-label="Bag size" value={line.bagSizeLabel} onChange={(e) => setManualLines(manualLines.map((current, i) => (i === index ? { ...current, bagSizeLabel: e.target.value } : current)))} placeholder="Bag size e.g. 50kg" className={cn(fieldClass, 'h-11')} />
                  <input aria-label="Quantity in bags" type="number" min={1} max={10000} value={line.quantity} onChange={(e) => setManualLines(manualLines.map((current, i) => (i === index ? { ...current, quantity: e.target.value } : current)))} placeholder="Bags" className={cn(fieldClass, 'h-11')} />
                  <input aria-label="Unit price in naira" type="number" min={0} step="0.01" inputMode="decimal" value={line.unitPriceNaira} onChange={(e) => setManualLines(manualLines.map((current, i) => (i === index ? { ...current, unitPriceNaira: e.target.value } : current)))} placeholder="Price per bag (₦)" className={cn(fieldClass, 'h-11')} />
                  <button type="button" aria-label="Remove line" onClick={() => setManualLines(manualLines.filter((_, i) => i !== index))} className="grid size-11 place-items-center rounded-full text-ink/40 hover:bg-flame/10 hover:text-flame">
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setManualLines([...manualLines, { productName: '', bagSizeLabel: '', quantity: '1', unitPriceNaira: '' }])} className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-royal-700 hover:underline">
              <Plus className="size-4" aria-hidden /> Add another item
            </button>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="manual-requirements" className="text-xs font-semibold text-ink/60">Requirements</label>
                <textarea id="manual-requirements" value={manual.requirements} onChange={(e) => setManual({ ...manual, requirements: e.target.value })} className={cn(fieldClass, 'min-h-24 py-2.5 text-xs')} />
              </div>
              <div>
                <label htmlFor="manual-notes" className="text-xs font-semibold text-ink/60">Notes</label>
                <textarea id="manual-notes" value={manual.notes} onChange={(e) => setManual({ ...manual, notes: e.target.value })} className={cn(fieldClass, 'min-h-24 py-2.5 text-xs')} />
              </div>
            </div>
            <Button type="submit" size="sm" className="mt-4">
              Save manual order
            </Button>
          </form>
        )}

        {tab === 'overview' && (
          <section className="mt-6 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Sales total" value={formatNaira((stats?.sales.totalKobo ?? 0) / 100)} hint="Priced lines, non-cancelled orders" />
              <Stat label="Orders" value={String(stats?.orders.count ?? 0)} hint={`${fromDate} to ${toDate}`} />
              <Stat label="Open enquiries" value={String(stats?.enquiries.openCount ?? 0)} hint={`${stats?.enquiries.count ?? 0} enquiries in range`} />
              <Stat label="Unpriced lines" value={String(stats?.sales.unpricedLines ?? 0)} hint={(stats?.sales.unpricedLines ?? 0) > 0 ? 'Excluded from sales total' : 'Everything priced'} />
            </div>
            <div className="grid gap-3 rounded-2xl border border-ink/5 bg-white p-4 shadow-soft">
              <h2 className="font-display text-base font-semibold text-ink">Revenue by day</h2>
              {(stats?.revenueByDay.length ?? 0) === 0 ? (
                <p className="text-sm text-ink/45">No sales in this range yet.</p>
              ) : (
                <ul className="space-y-2">
                  {stats?.revenueByDay.map((day) => (
                    <li key={day.day} className="grid grid-cols-[7rem_1fr_auto] items-center gap-3 text-xs">
                      <span className="font-semibold text-ink/60">{formatDay(day.day)}</span>
                      <span className="h-3 overflow-hidden rounded-full bg-mist">
                        <span className="block h-full rounded-full bg-royal-600" style={{ width: `${Math.max(2, Math.round((day.totalKobo / maxDayTotal) * 100))}%` }} />
                      </span>
                      <span className="font-semibold text-ink">{formatNaira(day.totalKobo / 100)} <span className="font-normal text-ink/40">({day.orders})</span></span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="rounded-2xl border border-ink/5 bg-white p-4 shadow-soft">
              <h2 className="font-display text-base font-semibold text-ink">Best-selling products</h2>
              {(stats?.bestSellers.length ?? 0) === 0 ? (
                <p className="mt-2 text-sm text-ink/45">No items sold in this range yet.</p>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-ink/10 text-[10px] uppercase tracking-[0.12em] text-ink/40">
                        <th className="pb-2 pr-3 font-semibold">Product</th>
                        <th className="pb-2 pr-3 font-semibold">Bag size</th>
                        <th className="pb-2 pr-3 font-semibold">Bags</th>
                        <th className="pb-2 text-right font-semibold">Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ink/5">
                      {stats?.bestSellers.map((item, index) => (
                        <tr key={`${item.productId ?? item.productName}-${item.bagSizeLabel ?? ''}-${index}`}>
                          <td className="py-2.5 pr-3 font-medium text-ink">{item.productName}</td>
                          <td className="py-2.5 pr-3 text-ink/55">{item.bagSizeLabel ?? '—'}</td>
                          <td className="py-2.5 pr-3 text-ink/55">{item.quantity}</td>
                          <td className="py-2.5 text-right font-semibold text-ink">{item.totalKobo === null ? 'Unpriced' : formatNaira(item.totalKobo / 100)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <p className="mt-3 text-xs text-ink/45">
                By status: {Object.entries(stats?.orders.byStatus ?? {}).map(([status, count]) => `${orderStatusLabels.get(status as RiceOrderStatus) ?? status} ${count}`).join(' · ') || '—'}
              </p>
            </div>
          </section>
        )}

        {tab === 'orders' && (
          <section className="mt-6">
            {loading && orders.length === 0 ? (
              <div className="grid place-items-center rounded-3xl border border-ink/5 bg-white py-20 shadow-soft">
                <Loader2 className="size-7 animate-spin text-royal-600" aria-hidden />
                <p className="mt-3 text-sm text-ink/50">Loading rice orders…</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="rounded-3xl border border-ink/5 bg-white p-10 text-center shadow-soft">
                <p className="font-display text-xl font-semibold text-ink">No rice orders found.</p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink/50">
                  No orders match this range, search and status filter.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const draft = draftFor(order)
                  const saving = savingReference === order.reference
                  const draftTotal = order.lines.reduce((sum, line) => {
                    const price = draftLinePrice(order, line.id)
                    return sum + (price ?? 0) * line.quantity
                  }, 0)
                  return (
                    <article key={order.reference} className="rounded-3xl border border-ink/5 bg-white p-5 shadow-soft">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-display text-lg font-semibold tracking-tight text-ink">{order.reference}</h2>
                            <StatusPill status={draft.status} />
                            <span className="inline-flex items-center rounded-full bg-ink-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink/55">
                              {order.paymentStatus.replace('_', ' ')}
                            </span>
                            <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/35">
                              {order.source === 'manual' ? 'Manual' : 'Website quote'}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-ink/45">
                            {formatDate(order.createdAt)}
                            {order.customerBusinessName ? ` · ${order.customerBusinessName}` : ''}
                            {order.fulfilment ? ` · ${order.fulfilment}` : ''}
                          </p>
                        </div>
                        <div className="text-left sm:text-right">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40">Order total</p>
                          <p className="font-display text-xl font-semibold tracking-tight text-ink">{formatNaira(draftTotal)}</p>
                          <p className="text-[11px] text-ink/45">
                            {order.unpricedLines > 0 ? `${order.unpricedLines} unpriced lines` : 'All lines priced'}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-5 lg:grid-cols-[1.5fr_0.8fr]">
                        <div>
                          <div className="rounded-2xl bg-mist/70 p-4">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <p className="text-sm font-semibold text-ink">{order.customerName}</p>
                              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink/55">
                                <a href={`tel:${order.phone.replace(/\s+/g, '')}`} className="font-semibold text-royal-700 hover:underline">{order.phone}</a>
                                {order.email && <a href={`mailto:${order.email}`} className="hover:underline">{order.email}</a>}
                              </div>
                            </div>
                            {order.deliveryLocation && <p className="mt-2 text-xs text-ink/55">Delivery: {order.deliveryLocation}</p>}
                            {order.requirements && (
                              <div className="mt-3 text-xs">
                                <p className="font-semibold text-ink/45">Requirements</p>
                                <p className="mt-1 leading-relaxed text-ink/65">{order.requirements}</p>
                              </div>
                            )}
                            {order.notes && (
                              <div className="mt-3 text-xs">
                                <p className="font-semibold text-ink/45">Customer notes</p>
                                <p className="mt-1 leading-relaxed text-ink/65">{order.notes}</p>
                              </div>
                            )}
                          </div>

                          {order.lines.length > 0 ? (
                            <div className="mt-3 overflow-x-auto">
                              <table className="w-full min-w-[560px] text-left text-xs">
                                <thead>
                                  <tr className="border-b border-ink/10 text-[10px] uppercase tracking-[0.12em] text-ink/40">
                                    <th className="pb-2 pr-3 font-semibold">Item</th>
                                    <th className="pb-2 pr-3 font-semibold">Bag size</th>
                                    <th className="pb-2 pr-3 font-semibold">Bags</th>
                                    <th className="pb-2 pr-3 font-semibold">Unit price (₦)</th>
                                    <th className="pb-2 text-right font-semibold">Line total</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-ink/5">
                                  {order.lines.map((line) => {
                                    const unit = draftLinePrice(order, line.id)
                                    return (
                                      <tr key={line.id} className="align-top">
                                        <td className="py-2.5 pr-3 font-medium text-ink">{line.productName}</td>
                                        <td className="py-2.5 pr-3 text-ink/55">{line.bagSizeLabel ?? '—'}</td>
                                        <td className="py-2.5 pr-3 text-ink/55">{line.quantity}</td>
                                        <td className="py-2.5">
                                          <input
                                            type="number"
                                            min={0}
                                            step="0.01"
                                            inputMode="decimal"
                                            value={draft.prices[line.id] ?? ''}
                                            onChange={(event) => updateOrderDraft(order, (current) => ({ ...current, prices: { ...current.prices, [line.id]: event.target.value } }))}
                                            aria-label={`Unit price for ${line.productName}`}
                                            placeholder="Unpriced"
                                            className="h-9 w-28 rounded-lg border border-ink/10 bg-white px-2.5 text-right text-xs text-ink focus:border-royal-600/30 focus:outline-none focus:ring-2 focus:ring-aqua/40"
                                          />
                                        </td>
                                        <td className="py-2.5 text-right font-semibold text-ink">{unit === null ? 'Unpriced' : formatNaira(unit * line.quantity)}</td>
                                      </tr>
                                    )
                                  })}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            <p className="mt-3 rounded-2xl border border-dashed border-ink/10 px-4 py-3 text-xs text-ink/45">
                              No product lines — requirements are in the customer notes above.
                            </p>
                          )}
                        </div>

                        <div>
                          <label htmlFor={`status-${order.reference}`} className="text-xs font-semibold text-ink/60">Status</label>
                          <select id={`status-${order.reference}`} value={draft.status} onChange={(event) => updateOrderDraft(order, (current) => ({ ...current, status: event.target.value as RiceOrderStatus }))} className={cn(fieldClass, 'h-10 text-xs')}>
                            {riceOrderStatuses.map((status) => (
                              <option key={status.value} value={status.value}>{status.label}</option>
                            ))}
                          </select>
                          <label htmlFor={`paystatus-${order.reference}`} className="mt-4 block text-xs font-semibold text-ink/60">Payment status</label>
                          <select id={`paystatus-${order.reference}`} value={draft.paymentStatus} onChange={(event) => updateOrderDraft(order, (current) => ({ ...current, paymentStatus: event.target.value as RicePaymentStatus }))} className={cn(fieldClass, 'h-10 text-xs')}>
                            {ricePaymentStatuses.map((status) => (
                              <option key={status.value} value={status.value}>{status.label}</option>
                            ))}
                          </select>
                          <label htmlFor={`paymethod-${order.reference}`} className="mt-4 block text-xs font-semibold text-ink/60">Payment method</label>
                          <select id={`paymethod-${order.reference}`} value={draft.paymentMethod} onChange={(event) => updateOrderDraft(order, (current) => ({ ...current, paymentMethod: event.target.value }))} className={cn(fieldClass, 'h-10 text-xs')}>
                            <option value="">Not recorded</option>
                            {ricePaymentMethods.map((method) => (
                              <option key={method.value} value={method.value}>{method.label}</option>
                            ))}
                          </select>
                          <label htmlFor={`paid-${order.reference}`} className="mt-4 block text-xs font-semibold text-ink/60">Amount paid (₦)</label>
                          <input id={`paid-${order.reference}`} type="number" min={0} step="0.01" inputMode="decimal" value={draft.amountPaidNaira} onChange={(event) => updateOrderDraft(order, (current) => ({ ...current, amountPaidNaira: event.target.value }))} placeholder="0" className={cn(fieldClass, 'h-10 text-xs')} />
                          <label htmlFor={`note-${order.reference}`} className="mt-4 block text-xs font-semibold text-ink/60">Internal note</label>
                          <textarea id={`note-${order.reference}`} value={draft.internalNote} maxLength={500} onChange={(event) => updateOrderDraft(order, (current) => ({ ...current, internalNote: event.target.value }))} placeholder="Follow-up, delivery notes…" className={cn(fieldClass, 'min-h-24 py-2.5 text-xs')} />
                          <Button type="button" size="sm" onClick={() => void handleSaveOrder(order)} disabled={saving} className="mt-3 w-full">
                            {saving ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <CheckCircle2 className="size-4" aria-hidden />}
                            {saving ? 'Saving…' : 'Save order'}
                          </Button>
                          <p className="mt-2 text-[10px] leading-relaxed text-ink/40">Leave a price blank to keep that line unpriced.</p>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        )}

        {tab === 'enquiries' && (
          <section className="mt-6">
            {enquiries.length === 0 ? (
              <div className="rounded-3xl border border-ink/5 bg-white p-10 text-center shadow-soft">
                <p className="font-display text-xl font-semibold text-ink">No enquiries found.</p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink/50">
                  Contact-form enquiries for the Rice Depot appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {enquiries.map((enquiry) => {
                  const draft = enquiryDraftFor(enquiry)
                  const saving = savingReference === enquiry.reference
                  return (
                    <article key={enquiry.reference} className="rounded-3xl border border-ink/5 bg-white p-5 shadow-soft">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h2 className="font-display text-base font-semibold text-ink">{enquiry.name}</h2>
                          <p className="mt-1 text-xs text-ink/45">{enquiry.reference} · {formatDate(enquiry.createdAt)}</p>
                        </div>
                        <span className="inline-flex items-center rounded-full bg-royal-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-royal-700 ring-1 ring-inset ring-royal-600/15">
                          {enquiryStatusLabels.get(draft.status) ?? draft.status}
                        </span>
                      </div>
                      <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink/65">{enquiry.message}</p>
                      <div className="mt-2 flex flex-wrap gap-x-3 text-xs text-ink/55">
                        <a href={`tel:${enquiry.phone.replace(/\s+/g, '')}`} className="font-semibold text-royal-700 hover:underline">{enquiry.phone}</a>
                        {enquiry.email && <a href={`mailto:${enquiry.email}`} className="hover:underline">{enquiry.email}</a>}
                        {enquiry.convertedOrderReference && <span>Converted to {enquiry.convertedOrderReference}</span>}
                      </div>
                      <div className="mt-4 grid gap-3 sm:grid-cols-3">
                        <div>
                          <label htmlFor={`enq-status-${enquiry.reference}`} className="text-xs font-semibold text-ink/60">Status</label>
                          <select id={`enq-status-${enquiry.reference}`} value={draft.status} onChange={(event) => setEnquiryDrafts((previous) => ({ ...previous, [enquiry.reference]: { ...draft, status: event.target.value as RiceEnquiryStatus } }))} className={cn(fieldClass, 'h-10 text-xs')}>
                            {riceEnquiryStatuses.map((status) => (
                              <option key={status.value} value={status.value}>{status.label}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label htmlFor={`enq-converted-${enquiry.reference}`} className="text-xs font-semibold text-ink/60">Converted order ref</label>
                          <input id={`enq-converted-${enquiry.reference}`} value={draft.convertedOrderReference} onChange={(event) => setEnquiryDrafts((previous) => ({ ...previous, [enquiry.reference]: { ...draft, convertedOrderReference: event.target.value } }))} placeholder="e.g. RWW-2026-0001" className={cn(fieldClass, 'h-10 font-mono text-xs')} />
                        </div>
                        <div>
                          <label htmlFor={`enq-note-${enquiry.reference}`} className="text-xs font-semibold text-ink/60">Internal note</label>
                          <input id={`enq-note-${enquiry.reference}`} value={draft.internalNote} maxLength={500} onChange={(event) => setEnquiryDrafts((previous) => ({ ...previous, [enquiry.reference]: { ...draft, internalNote: event.target.value } }))} className={cn(fieldClass, 'h-10 text-xs')} />
                        </div>
                      </div>
                      <Button type="button" size="sm" onClick={() => void handleSaveEnquiry(enquiry)} disabled={saving} className="mt-3">
                        {saving ? 'Saving…' : 'Save enquiry'}
                      </Button>
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        )}

        {tab === 'products' && (
          <section className="mt-6 space-y-4">
            <form onSubmit={handleCreateProduct} className="rounded-3xl border border-ink/5 bg-white p-5 shadow-soft">
              <h2 className="font-display text-lg font-semibold text-ink">Add catalogue item</h2>
              <p className="mt-1 text-xs text-ink/45">One row per brand × bag size. Leave price/bag size blank until confirmed — never guess.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label htmlFor="prod-brand" className="text-xs font-semibold text-ink/60">Brand *</label>
                  <input id="prod-brand" required value={newProduct.brand} onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })} className={cn(fieldClass, 'h-11')} />
                </div>
                <div>
                  <label htmlFor="prod-name" className="text-xs font-semibold text-ink/60">Name</label>
                  <input id="prod-name" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} placeholder="Defaults to brand" className={cn(fieldClass, 'h-11')} />
                </div>
                <div>
                  <label htmlFor="prod-bag" className="text-xs font-semibold text-ink/60">Bag size label</label>
                  <input id="prod-bag" value={newProduct.bagSizeLabel} onChange={(e) => setNewProduct({ ...newProduct, bagSizeLabel: e.target.value })} placeholder="e.g. 50kg bag" className={cn(fieldClass, 'h-11')} />
                </div>
                <div>
                  <label htmlFor="prod-kg" className="text-xs font-semibold text-ink/60">Bag size (kg)</label>
                  <input id="prod-kg" type="number" min={0} value={newProduct.bagSizeKg} onChange={(e) => setNewProduct({ ...newProduct, bagSizeKg: e.target.value })} className={cn(fieldClass, 'h-11')} />
                </div>
                <div>
                  <label htmlFor="prod-price" className="text-xs font-semibold text-ink/60">Price per bag (₦)</label>
                  <input id="prod-price" type="number" min={0} step="0.01" inputMode="decimal" value={newProduct.priceNaira} onChange={(e) => setNewProduct({ ...newProduct, priceNaira: e.target.value })} placeholder="Blank = on request" className={cn(fieldClass, 'h-11')} />
                </div>
                <div>
                  <label htmlFor="prod-stock" className="text-xs font-semibold text-ink/60">Stock status</label>
                  <select id="prod-stock" value={newProduct.stockStatus} onChange={(e) => setNewProduct({ ...newProduct, stockStatus: e.target.value as RiceStockStatus })} className={cn(fieldClass, 'h-11')}>
                    {riceStockStatuses.map((status) => (
                      <option key={status.value} value={status.value}>{status.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="prod-qty" className="text-xs font-semibold text-ink/60">Bags in stock</label>
                  <input id="prod-qty" type="number" min={0} value={newProduct.stockQtyBags} onChange={(e) => setNewProduct({ ...newProduct, stockQtyBags: e.target.value })} placeholder="Blank = unknown" className={cn(fieldClass, 'h-11')} />
                </div>
              </div>
              <Button type="submit" size="sm" className="mt-4">Add product</Button>
            </form>

            {products.length === 0 ? (
              <div className="rounded-3xl border border-ink/5 bg-white p-10 text-center shadow-soft">
                <p className="font-display text-xl font-semibold text-ink">Catalogue is empty.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {products.map((product) => {
                  const draft = productDraftFor(product)
                  const saving = savingReference === product.id
                  return (
                    <article key={product.id} className="rounded-3xl border border-ink/5 bg-white p-4 shadow-soft">
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr_auto]">
                        <div>
                          <label htmlFor={`p-name-${product.id}`} className="text-xs font-semibold text-ink/60">Product</label>
                          <input id={`p-name-${product.id}`} value={draft.name} onChange={(e) => setProductDrafts((prev) => ({ ...prev, [product.id]: { ...draft, name: e.target.value } }))} className={cn(fieldClass, 'h-10 text-xs')} />
                          <p className="mt-1 font-mono text-[10px] text-ink/35">{product.id}</p>
                        </div>
                        <div>
                          <label htmlFor={`p-bag-${product.id}`} className="text-xs font-semibold text-ink/60">Bag size</label>
                          <input id={`p-bag-${product.id}`} value={draft.bagSizeLabel} onChange={(e) => setProductDrafts((prev) => ({ ...prev, [product.id]: { ...draft, bagSizeLabel: e.target.value } }))} placeholder="Not set" className={cn(fieldClass, 'h-10 text-xs')} />
                        </div>
                        <div>
                          <label htmlFor={`p-price-${product.id}`} className="text-xs font-semibold text-ink/60">Price (₦/bag)</label>
                          <input id={`p-price-${product.id}`} type="number" min={0} step="0.01" inputMode="decimal" value={draft.priceNaira} onChange={(e) => setProductDrafts((prev) => ({ ...prev, [product.id]: { ...draft, priceNaira: e.target.value } }))} placeholder="On request" className={cn(fieldClass, 'h-10 text-xs')} />
                        </div>
                        <div>
                          <label htmlFor={`p-stock-${product.id}`} className="text-xs font-semibold text-ink/60">Stock</label>
                          <select id={`p-stock-${product.id}`} value={draft.stockStatus} onChange={(e) => setProductDrafts((prev) => ({ ...prev, [product.id]: { ...draft, stockStatus: e.target.value as RiceStockStatus } }))} className={cn(fieldClass, 'h-10 text-xs')}>
                            {riceStockStatuses.map((status) => (
                              <option key={status.value} value={status.value}>{status.label}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label htmlFor={`p-qty-${product.id}`} className="text-xs font-semibold text-ink/60">Bags</label>
                          <input id={`p-qty-${product.id}`} type="number" min={0} value={draft.stockQtyBags} onChange={(e) => setProductDrafts((prev) => ({ ...prev, [product.id]: { ...draft, stockQtyBags: e.target.value } }))} placeholder="Unknown" className={cn(fieldClass, 'h-10 text-xs')} />
                        </div>
                        <div className="flex items-end gap-3 pb-1">
                          <label className="flex items-center gap-2 text-xs font-semibold text-ink/60">
                            <input type="checkbox" checked={draft.active} onChange={(e) => setProductDrafts((prev) => ({ ...prev, [product.id]: { ...draft, active: e.target.checked } }))} className="size-4 accent-royal-600" />
                            Active
                          </label>
                          <Button type="button" size="sm" onClick={() => void handleSaveProduct(product)} disabled={saving}>
                            {saving ? 'Saving…' : 'Save'}
                          </Button>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        )}

        <p className="mt-8 pb-4 text-center text-[11px] text-ink/35">
          Rice Depot access is restricted to the rice manager token. Amounts are stored in kobo.
        </p>
      </main>
    </div>
  )
}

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
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'
import { Button } from '@/components/ui/Button'
import {
  AdminAccessError,
  adminStatuses,
  fetchAdminOrders,
  updateAdminOrder,
  type AdminOrder,
  type AdminOrderStatus,
} from '@/lib/admin'
import { formatNaira } from '@/lib/format'
import { useSeo } from '@/hooks/useSeo'
import { cn } from '@/lib/utils'

const TOKEN_KEY = 'gezeora.admin.token'

type StatusFilter = 'all' | AdminOrderStatus

interface OrderDraft {
  status: AdminOrderStatus
  note: string
  prices: Record<string, string>
}

type Drafts = Record<string, OrderDraft>

const fieldClass =
  'mt-1.5 w-full rounded-xl border border-ink/10 bg-white px-3.5 text-sm text-ink placeholder:text-ink/30 focus:border-royal-600/30 focus:outline-none focus:ring-2 focus:ring-aqua/50'

const statusStyles: Record<AdminOrderStatus, string> = {
  new: 'bg-royal-50 text-royal-700 ring-royal-600/15',
  confirmed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
  preparing: 'bg-amber-50 text-amber-700 ring-amber-600/15',
  ready: 'bg-sky-50 text-sky-700 ring-sky-600/15',
  completed: 'bg-ink-50 text-ink/65 ring-ink/10',
  cancelled: 'bg-flame/10 text-flame ring-flame/15',
}

const statusLabels = new Map(adminStatuses.map((status) => [status.value, status.label]))

function readToken(): string {
  try {
    return window.sessionStorage.getItem(TOKEN_KEY) ?? ''
  } catch {
    return ''
  }
}

function currentMonth(): string {
  const watNow = new Date(Date.now() + 60 * 60 * 1000)
  return `${watNow.getUTCFullYear()}-${String(watNow.getUTCMonth() + 1).padStart(2, '0')}`
}

function monthRange(month: string) {
  const [year, monthNumber] = month.split('-').map(Number)
  const next = new Date(Date.UTC(year, monthNumber, 1))
  return {
    from: `${month}-01`,
    to: next.toISOString().slice(0, 10),
  }
}

function monthLabel(month: string): string {
  return new Intl.DateTimeFormat('en-NG', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${month}-01T12:00:00Z`))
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

function orderTypeLabel(type: string): string {
  if (type === 'bakery-order') return 'Bakery order'
  if (type === 'rice-quote') return 'Rice quote'
  return type
}

function makeDraft(order: AdminOrder): OrderDraft {
  return {
    status: order.status,
    note: order.note,
    prices: Object.fromEntries(
      order.lines.map((line) => [
        line.id,
        line.unitPriceKobo > 0 ? String(line.unitPriceKobo / 100) : '',
      ]),
    ),
  }
}

function makeDrafts(orders: AdminOrder[]): Drafts {
  return Object.fromEntries(orders.map((order) => [order.reference, makeDraft(order)]))
}

function priceValue(value: string): number | null {
  if (!value.trim()) return 0
  const amount = Number(value)
  if (!Number.isFinite(amount) || amount < 0 || amount > 100_000_000) return null
  return amount
}

function csvCell(value: unknown): string {
  let text = String(value ?? '')
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}

function StatusPill({ status }: { status: AdminOrderStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ring-1 ring-inset',
        statusStyles[status],
      )}
    >
      {statusLabels.get(status) ?? status}
    </span>
  )
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-ink/5 bg-white p-4 shadow-soft print:border-ink/15 print:shadow-none">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40">{label}</p>
      <p className="mt-2 font-display text-xl font-semibold tracking-tight text-ink">{value}</p>
      <p className="mt-0.5 text-[11px] text-ink/45">{hint}</p>
    </div>
  )
}

function AdminHeader({ onLogout }: { onLogout?: () => void }) {
  return (
    <header className="border-b border-white/10 bg-ink text-white print:hidden">
      <div className="container-x flex min-h-16 flex-wrap items-center justify-between gap-3 py-3">
        <div className="flex items-center gap-3">
          <Logo className="border-white/10 bg-white px-2.5 py-1.5" imgClassName="h-7 sm:h-7" />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-aqua">Admin</p>
            <p className="text-sm font-semibold">Order manager</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/"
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

function LoginScreen({
  token,
  onChange,
  showToken,
  onToggleShow,
  onSubmit,
  error,
}: {
  token: string
  onChange: (value: string) => void
  showToken: boolean
  onToggleShow: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  error: string
}) {
  return (
    <div className="min-h-svh bg-mist">
      <AdminHeader />
      <main className="container-x flex min-h-[calc(100svh-4rem)] items-center justify-center py-12">
        <form
          onSubmit={onSubmit}
          className="w-full max-w-md rounded-3xl border border-ink/5 bg-white p-6 shadow-lifted sm:p-8"
        >
          <span className="grid size-14 place-items-center rounded-2xl bg-royal-50 text-royal-700">
            <ShieldCheck className="size-6" aria-hidden />
          </span>
          <p className="eyebrow mt-5">Protected access</p>
          <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink">
            Admin sign in
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink/55">
            Enter the admin token configured in Cloudflare. It is kept in this browser tab only.
          </p>

          <label htmlFor="admin-token" className="mt-6 block text-sm font-medium text-ink">
            Admin token
          </label>
          <div className="relative">
            <input
              id="admin-token"
              type={showToken ? 'text' : 'password'}
              value={token}
              onChange={(event) => onChange(event.target.value)}
              autoComplete="current-password"
              autoFocus
              placeholder="Paste ADMIN_TOKEN"
              className={cn(fieldClass, 'h-12 pr-12 font-mono text-xs')}
            />
            <button
              type="button"
              onClick={onToggleShow}
              aria-label={showToken ? 'Hide admin token' : 'Show admin token'}
              className="absolute right-1.5 top-[calc(50%+3px)] grid size-9 -translate-y-1/2 place-items-center rounded-lg text-ink/40 transition-colors hover:bg-ink/5 hover:text-ink"
            >
              {showToken ? (
                <EyeOff className="size-4" aria-hidden />
              ) : (
                <Eye className="size-4" aria-hidden />
              )}
            </button>
          </div>

          {error && (
            <p role="alert" className="mt-3 text-sm text-flame">
              {error}
            </p>
          )}

          <Button type="submit" size="lg" className="mt-6 w-full">
            Open order manager
          </Button>
          <p className="mt-4 text-[11px] leading-relaxed text-ink/40">
            The token is never included in the page source or saved to local storage.
          </p>
        </form>
      </main>
    </div>
  )
}

export default function AdminOrders() {
  useSeo({
    title: 'Order manager · Gezeora',
    description: 'Private Gezeora order management.',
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

  const [token, setToken] = useState(readToken)
  const [tokenInput, setTokenInput] = useState('')
  const [showToken, setShowToken] = useState(false)
  const [authError, setAuthError] = useState('')
  const [month, setMonth] = useState(currentMonth)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [drafts, setDrafts] = useState<Drafts>({})
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [savingReference, setSavingReference] = useState<string | null>(null)

  const range = useMemo(() => monthRange(month), [month])

  const logout = useCallback((message = '') => {
    try {
      window.sessionStorage.removeItem(TOKEN_KEY)
    } catch {
      setAuthError(message)
    }
    setToken('')
    setOrders([])
    setDrafts({})
    setLoadError('')
    setAuthError(message)
  }, [])

  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    setLoading(true)
    setLoadError('')

    fetchAdminOrders(token, range.from, range.to, controller.signal)
      .then((data) => {
        setOrders(data)
        setDrafts(makeDrafts(data))
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        if (error instanceof AdminAccessError && error.status === 401) {
          logout(error.message)
          return
        }
        setLoadError(error instanceof Error ? error.message : 'Could not load orders.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [token, range.from, range.to, refreshKey, logout])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 4500)
    return () => window.clearTimeout(timer)
  }, [notice])

  const handleLogin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextToken = tokenInput.trim()
    if (!nextToken) {
      setAuthError('Enter the admin token to continue.')
      return
    }
    try {
      window.sessionStorage.setItem(TOKEN_KEY, nextToken)
    } catch {
      setAuthError('This browser could not store the admin token.')
      return
    }
    setAuthError('')
    setToken(nextToken)
    setTokenInput('')
  }

  const updateDraft = (
    order: AdminOrder,
    update: (current: OrderDraft) => OrderDraft,
  ) => {
    setDrafts((previous) => {
      const current = previous[order.reference] ?? makeDraft(order)
      return { ...previous, [order.reference]: update(current) }
    })
  }

  const draftFor = (order: AdminOrder): OrderDraft =>
    drafts[order.reference] ?? makeDraft(order)

  const lineUnitPrice = (order: AdminOrder, lineId: string): number => {
    const value = priceValue(draftFor(order).prices[lineId] ?? '')
    return value ?? 0
  }

  const draftTotal = (order: AdminOrder): number =>
    order.lines.reduce(
      (total, line) => total + lineUnitPrice(order, line.id) * line.quantity,
      0,
    )

  const visibleOrders = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false
      if (!needle) return true
      return [
        order.reference,
        order.clientReference,
        order.customerName,
        order.phone,
        order.businessLabel,
        order.status,
        order.notes,
        order.requirements,
        ...order.lines.map((line) => `${line.productName} ${line.sizeLabel}`),
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(needle))
    })
  }, [orders, query, statusFilter])

  const totals = useMemo(() => {
    return {
      count: visibleOrders.length,
      confirmedKobo: visibleOrders.reduce((total, order) => total + order.totalKobo, 0),
      unpriced: visibleOrders.reduce((total, order) => total + order.unpricedLines, 0),
      paid: visibleOrders.filter((order) => order.paid).length,
    }
  }, [visibleOrders])

  const handleSave = async (order: AdminOrder) => {
    const draft = draftFor(order)
    const prices: Array<{ lineId: string; unitPriceNaira: number }> = []

    for (const line of order.lines) {
      const amount = priceValue(draft.prices[line.id] ?? '')
      if (amount === null) {
        setActionError(`Enter a valid price for ${line.productName} (${line.sizeLabel}).`)
        return
      }
      prices.push({ lineId: line.id, unitPriceNaira: amount })
    }

    setSavingReference(order.reference)
    setActionError('')

    try {
      await updateAdminOrder(token, {
        reference: order.reference,
        status: draft.status,
        note: draft.note,
        prices,
      })
      setNotice(`${order.reference} saved.`)
      setRefreshKey((value) => value + 1)
    } catch (error) {
      if (error instanceof AdminAccessError && error.status === 401) {
        logout(error.message)
        return
      }
      setActionError(error instanceof Error ? error.message : 'Could not save this order.')
    } finally {
      setSavingReference(null)
    }
  }

  const downloadCsv = () => {
    if (visibleOrders.length === 0) {
      setActionError('There are no orders to export.')
      return
    }

    const header = [
      'Reference',
      'Client reference',
      'Created',
      'Business',
      'Type',
      'Customer',
      'Phone',
      'Email',
      'Status',
      'Paid',
      'Product',
      'Size',
      'Quantity',
      'Unit price (NGN)',
      'Line total (NGN)',
      'Order total (NGN)',
      'Note',
      'Requirements',
    ]

    const rows: string[][] = [header]

    for (const order of visibleOrders) {
      const base = [
        order.reference,
        order.clientReference ?? '',
        formatDate(order.createdAt),
        order.businessLabel,
        orderTypeLabel(order.type),
        order.customerName,
        order.phone,
        order.email ?? '',
        statusLabels.get(order.status) ?? order.status,
        order.paid ? 'Yes' : 'No',
      ]
      const end = [
        formatNaira(order.totalKobo / 100).replace(/[^\d.-]/g, ''),
        order.note,
        order.requirements ?? '',
      ]

      if (order.lines.length === 0) {
        rows.push([...base, '', '', '', '', '', ...end])
        continue
      }

      for (const line of order.lines) {
        rows.push([
          ...base,
          line.productName,
          line.sizeLabel,
          String(line.quantity),
          String(line.unitPriceKobo / 100),
          String(line.lineTotalKobo / 100),
          ...end,
        ])
      }
    }

    const csv = rows.map((row) => row.map(csvCell).join(',')).join('\r\n')
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `gezeora-orders-${month}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  if (!token) {
    return (
      <LoginScreen
        token={tokenInput}
        onChange={setTokenInput}
        showToken={showToken}
        onToggleShow={() => setShowToken((value) => !value)}
        onSubmit={handleLogin}
        error={authError}
      />
    )
  }

  return (
    <div className="min-h-svh bg-mist">
      <AdminHeader onLogout={() => logout()} />

      <main className="container-x py-8 sm:py-10">
        <div className="print:hidden">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="eyebrow">Operations</p>
              <h1 className="mt-3 font-display text-[clamp(2rem,4vw,3rem)] font-semibold tracking-[-0.03em] text-ink">
                Order manager
              </h1>
              <p className="mt-2 text-sm text-ink/55">
                Review orders, set confirmed prices and keep the month reconciled.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setRefreshKey((value) => value + 1)}>
                <RefreshCw className={cn('size-4', loading && 'animate-spin')} aria-hidden />
                Refresh
              </Button>
              <Button variant="secondary" size="sm" onClick={downloadCsv}>
                <Download className="size-4" aria-hidden />
                Export CSV
              </Button>
              <Button size="sm" onClick={() => window.print()}>
                <Printer className="size-4" aria-hidden />
                Print report
              </Button>
            </div>
          </div>

          <div className="mt-6 grid gap-3 rounded-2xl border border-ink/5 bg-white p-4 shadow-soft sm:grid-cols-2 lg:grid-cols-[0.75fr_1.25fr_0.9fr]">
            <div>
              <label htmlFor="admin-month" className="text-xs font-semibold text-ink/60">
                Month
              </label>
              <input
                id="admin-month"
                type="month"
                value={month}
                onChange={(event) => setMonth(event.target.value || currentMonth())}
                className={cn(fieldClass, 'h-11')}
              />
            </div>
            <div>
              <label htmlFor="admin-search" className="text-xs font-semibold text-ink/60">
                Search
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-[calc(50%+3px)] size-4 -translate-y-1/2 text-ink/35"
                  aria-hidden
                />
                <input
                  id="admin-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Reference, customer, phone or product"
                  className={cn(fieldClass, 'h-11 pl-9')}
                />
              </div>
            </div>
            <div>
              <label htmlFor="admin-status-filter" className="text-xs font-semibold text-ink/60">
                Status
              </label>
              <select
                id="admin-status-filter"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
                className={cn(fieldClass, 'h-11')}
              >
                <option value="all">All statuses</option>
                {adminStatuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Orders" value={String(totals.count)} hint={`${monthLabel(month)}`} />
            <Stat
              label="Confirmed value"
              value={formatNaira(totals.confirmedKobo / 100)}
              hint="Saved line prices"
            />
            <Stat
              label="Unpriced lines"
              value={String(totals.unpriced)}
              hint={totals.unpriced > 0 ? 'Awaiting confirmed prices' : 'Everything is priced'}
            />
            <Stat label="Paid online" value={String(totals.paid)} hint="Paystack-verified orders" />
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
        </div>

        <div className="hidden print:mb-4 print:block">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/50">
            Gezeora order report
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-ink">{monthLabel(month)}</h1>
          <p className="mt-1 text-xs text-ink/50">
            Generated {formatDate(new Date().toISOString())} · {totals.count} orders ·{' '}
            {formatNaira(totals.confirmedKobo / 100)} confirmed · {totals.unpriced} unpriced lines
          </p>
          <div className="mt-3 grid grid-cols-4 gap-2 print:grid">
            <Stat label="Orders" value={String(totals.count)} hint={monthLabel(month)} />
            <Stat
              label="Confirmed value"
              value={formatNaira(totals.confirmedKobo / 100)}
              hint="Saved line prices"
            />
            <Stat label="Unpriced lines" value={String(totals.unpriced)} hint="Needs pricing" />
            <Stat label="Paid online" value={String(totals.paid)} hint="Verified" />
          </div>
        </div>

        {loading && orders.length === 0 ? (
          <div className="mt-8 grid place-items-center rounded-3xl border border-ink/5 bg-white py-20 shadow-soft">
            <Loader2 className="size-7 animate-spin text-royal-600" aria-hidden />
            <p className="mt-3 text-sm text-ink/50">Loading orders…</p>
          </div>
        ) : visibleOrders.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-ink/5 bg-white p-10 text-center shadow-soft">
            <p className="font-display text-xl font-semibold text-ink">No orders found.</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink/50">
              {orders.length === 0
                ? `There are no orders stored for ${monthLabel(month)}.`
                : 'No orders match the current search and status filter.'}
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4 print:mt-4 print:space-y-6">
            {visibleOrders.map((order) => {
              const draft = draftFor(order)
              const total = draftTotal(order)
              const saving = savingReference === order.reference
              return (
                <article
                  key={order.reference}
                  className="rounded-3xl border border-ink/5 bg-white p-5 shadow-soft print:break-inside-avoid print:rounded-none print:border-x-0 print:border-t-0 print:p-0 print:pb-5 print:shadow-none"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-lg font-semibold tracking-tight text-ink">
                          {order.reference}
                        </h2>
                        <StatusPill status={draft.status} />
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em]',
                            order.paid
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-ink-50 text-ink/50',
                          )}
                        >
                          {order.paid ? 'Paid online' : 'Payment pending'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-ink/45">
                        {formatDate(order.createdAt)} · {order.businessLabel} ·{' '}
                        {orderTypeLabel(order.type)}
                        {order.clientReference ? ` · Client ref ${order.clientReference}` : ''}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40">
                        Order total
                      </p>
                      <p className="font-display text-xl font-semibold tracking-tight text-ink">
                        {formatNaira(total)}
                      </p>
                      <p className="text-[11px] text-ink/45">
                        {order.unpricedLines > 0
                          ? `${order.unpricedLines} saved line${order.unpricedLines === 1 ? '' : 's'} unpriced`
                          : 'All saved lines priced'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-5 lg:grid-cols-[1.5fr_0.8fr]">
                    <div>
                      <div className="rounded-2xl bg-mist/70 p-4 print:bg-transparent print:p-0">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="text-sm font-semibold text-ink">{order.customerName}</p>
                          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink/55">
                            <a href={`tel:${order.phone.replace(/\s+/g, '')}`} className="hover:underline">
                              {order.phone}
                            </a>
                            {order.email && (
                              <a href={`mailto:${order.email}`} className="hover:underline">
                                {order.email}
                              </a>
                            )}
                          </div>
                        </div>

                        <dl className="mt-3 grid gap-x-4 gap-y-2 text-xs sm:grid-cols-2">
                          {order.slot && (
                            <div>
                              <dt className="font-semibold text-ink/45">Slot</dt>
                              <dd className="text-ink/65">{order.slot}</dd>
                            </div>
                          )}
                          {order.fulfilment && (
                            <div>
                              <dt className="font-semibold text-ink/45">Fulfilment</dt>
                              <dd className="capitalize text-ink/65">{order.fulfilment}</dd>
                            </div>
                          )}
                          {order.deliveryLocation && (
                            <div>
                              <dt className="font-semibold text-ink/45">Delivery</dt>
                              <dd className="text-ink/65">{order.deliveryLocation}</dd>
                            </div>
                          )}
                          {order.wholesale !== null && (
                            <div>
                              <dt className="font-semibold text-ink/45">Order type</dt>
                              <dd className="text-ink/65">
                                {order.wholesale ? 'Wholesale / bulk' : 'Regular'}
                              </dd>
                            </div>
                          )}
                          {order.statusUpdatedAt && (
                            <div>
                              <dt className="font-semibold text-ink/45">Last saved</dt>
                              <dd className="text-ink/65">{formatDate(order.statusUpdatedAt)}</dd>
                            </div>
                          )}
                        </dl>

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
                          <table className="w-full min-w-[560px] text-left text-xs print:min-w-0">
                            <thead>
                              <tr className="border-b border-ink/10 text-[10px] uppercase tracking-[0.12em] text-ink/40">
                                <th className="pb-2 pr-3 font-semibold">Item</th>
                                <th className="pb-2 pr-3 font-semibold">Size</th>
                                <th className="pb-2 pr-3 font-semibold">Qty</th>
                                <th className="pb-2 pr-3 font-semibold">Unit price (NGN)</th>
                                <th className="pb-2 text-right font-semibold">Line total</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-ink/5">
                              {order.lines.map((line) => {
                                const unit = lineUnitPrice(order, line.id)
                                return (
                                  <tr key={line.id} className="align-top">
                                    <td className="py-2.5 pr-3">
                                      <span className="font-medium text-ink">{line.productName}</span>
                                      {line.confirmed && (
                                        <span className="ml-2 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                                          Confirmed
                                        </span>
                                      )}
                                    </td>
                                    <td className="py-2.5 pr-3 text-ink/55">{line.sizeLabel}</td>
                                    <td className="py-2.5 pr-3 text-ink/55">{line.quantity}</td>
                                    <td className="py-2.5 pr-3">
                                      <div className="print:hidden">
                                        <input
                                          type="number"
                                          min={0}
                                          max={100000000}
                                          step="0.01"
                                          inputMode="decimal"
                                          value={draft.prices[line.id] ?? ''}
                                          onChange={(event) =>
                                            updateDraft(order, (current) => ({
                                              ...current,
                                              prices: {
                                                ...current.prices,
                                                [line.id]: event.target.value,
                                              },
                                            }))
                                          }
                                          aria-label={`Unit price for ${line.productName}, ${line.sizeLabel}`}
                                          placeholder="Not priced"
                                          className="h-9 w-28 rounded-lg border border-ink/10 bg-white px-2.5 text-right text-xs text-ink focus:border-royal-600/30 focus:outline-none focus:ring-2 focus:ring-aqua/40"
                                        />
                                      </div>
                                      <span className="hidden print:inline">
                                        {unit > 0 ? formatNaira(unit) : 'Not priced'}
                                      </span>
                                    </td>
                                    <td className="py-2.5 text-right font-semibold text-ink">
                                      {unit > 0 ? formatNaira(unit * line.quantity) : '—'}
                                    </td>
                                  </tr>
                                )
                              })}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <p className="mt-3 rounded-2xl border border-dashed border-ink/10 px-4 py-3 text-xs text-ink/45">
                          No product lines on this request. Use the internal note to record the
                          quotation or follow-up.
                        </p>
                      )}
                    </div>

                    <div className="print:hidden">
                      <label
                        htmlFor={`status-${order.reference}`}
                        className="text-xs font-semibold text-ink/60"
                      >
                        Status
                      </label>
                      <select
                        id={`status-${order.reference}`}
                        value={draft.status}
                        onChange={(event) =>
                          updateDraft(order, (current) => ({
                            ...current,
                            status: event.target.value as AdminOrderStatus,
                          }))
                        }
                        className={cn(fieldClass, 'h-10 text-xs')}
                      >
                        {adminStatuses.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>

                      <label
                        htmlFor={`note-${order.reference}`}
                        className="mt-4 block text-xs font-semibold text-ink/60"
                      >
                        Internal note
                      </label>
                      <textarea
                        id={`note-${order.reference}`}
                        value={draft.note}
                        maxLength={500}
                        onChange={(event) =>
                          updateDraft(order, (current) => ({
                            ...current,
                            note: event.target.value,
                          }))
                        }
                        placeholder="Confirmed prices, delivery notes or follow-up."
                        className={cn(fieldClass, 'min-h-28 py-2.5 text-xs')}
                      />

                      <Button
                        type="button"
                        size="sm"
                        onClick={() => void handleSave(order)}
                        disabled={saving}
                        className="mt-3 w-full"
                      >
                        {saving ? (
                          <Loader2 className="size-4 animate-spin" aria-hidden />
                        ) : (
                          <CheckCircle2 className="size-4" aria-hidden />
                        )}
                        {saving ? 'Saving…' : 'Save order'}
                      </Button>
                      <p className="mt-2 text-[10px] leading-relaxed text-ink/40">
                        Prices are saved per line. Leave a price blank to keep it unpriced.
                      </p>
                    </div>

                    <div className="hidden print:block">
                      <p className="text-xs">
                        <span className="font-semibold text-ink">Status:</span>{' '}
                        {statusLabels.get(draft.status) ?? draft.status}
                      </p>
                      {draft.note && (
                        <p className="mt-1 text-xs">
                          <span className="font-semibold text-ink">Note:</span> {draft.note}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        <p className="mt-8 pb-4 text-center text-[11px] text-ink/35 print:hidden">
          Admin access is restricted. Prices are stored as confirmed line values.
        </p>
      </main>
    </div>
  )
}

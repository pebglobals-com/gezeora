import { useMemo, type ReactNode } from 'react'
import { ChevronDown, Search, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { ProductCard } from '@/components/product/ProductCard'
import { Button } from '@/components/ui/Button'
import { brands, products, type Category } from '@/data/products'
import { bakery, bakeryHref, bakeryWaLink } from '@/data/bakery'
import { useSeo } from '@/hooks/useSeo'
import { cn } from '@/lib/utils'

type SortKey = 'featured' | 'name-asc' | 'name-desc'

const sortOptions: { value: SortKey; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'name-asc', label: 'Name: A–Z' },
  { value: 'name-desc', label: 'Name: Z–A' },
]

const brandNames = new Map(brands.map((brand) => [brand.id, brand.name]))

function parseCategory(value: string | null): Category | 'all' {
  if (value === 'bread') return 'Bread'
  if (value === 'biscuits') return 'Biscuits'
  return 'all'
}

function FilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
        active
          ? 'border-accent bg-accent text-white'
          : 'border-ink/10 bg-white text-ink/55 hover:border-accent/30 hover:text-ink',
      )}
    >
      {children}
    </button>
  )
}

export default function Shop() {
  useSeo({
    title: `Shop · ${bakery.name}`,
    description: `Browse breads and biscuits from ${bakery.name} in Warri. Add items to your enquiry list and confirm pricing on WhatsApp.`,
  })
  const missingProductHref = bakeryWaLink(
    'I am looking for a product that is not listed on your website.',
  )
  const packSizeHref = bakeryWaLink('I would like to ask about a pack size or quantity.')
  const [searchParams, setSearchParams] = useSearchParams()

  const query = searchParams.get('q') ?? ''
  const brandParam = searchParams.get('brand') ?? 'all'
  const brandId = brands.some((brand) => brand.id === brandParam) ? brandParam : 'all'
  const category = parseCategory(searchParams.get('category'))
  const sortParam = searchParams.get('sort')
  const sort: SortKey =
    sortParam === 'name-asc' || sortParam === 'name-desc' ? sortParam : 'featured'

  const setParam = (key: string, value: string) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        if (!value || value === 'all' || (key === 'sort' && value === 'featured')) {
          next.delete(key)
        } else {
          next.set(key, value)
        }
        return next
      },
      { replace: true },
    )
  }

  const reset = () => setSearchParams({}, { replace: true })

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const brandName = brandId === 'all' ? undefined : brandNames.get(brandId)

    return products
      .filter((product) => {
        if (brandName && product.brand !== brandName) return false
        if (category !== 'all' && product.category !== category) return false
        if (!needle) return true
        return [
          product.name,
          product.brand,
          product.category,
          product.description,
          ...(product.badges ?? []),
        ]
          .join(' ')
          .toLowerCase()
          .includes(needle)
      })
      .sort((a, b) => {
        if (sort === 'name-asc') return a.name.localeCompare(b.name)
        if (sort === 'name-desc') return b.name.localeCompare(a.name)
        return (
          Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
          a.name.localeCompare(b.name)
        )
      })
  }, [brandId, category, query, sort])

  const hasFilters =
    Boolean(query) || brandId !== 'all' || category !== 'all' || sort !== 'featured'

  return (
    <section className="bg-mist">
      <div className="container-x pt-10 sm:pt-14">
        <nav aria-label="Breadcrumb" className="text-xs text-ink/45">
          <ol className="flex items-center gap-2">
            <li>
              <Link to="/" className="transition-colors hover:text-ink">
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link to={bakeryHref()} className="transition-colors hover:text-ink">
                {bakery.shortName}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="font-medium text-ink/70">
              Shop
            </li>
          </ol>
        </nav>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow">Our range</p>
            <h1 className="mt-3 text-[clamp(2.1rem,4vw,3.2rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink">
              Breads and biscuits, baked in Warri.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-ink/60">
              Browse the full {bakery.name} range. Add what you need, then send your order
              to our team on WhatsApp — we will confirm availability, pack sizes and
              pricing.
            </p>
          </div>
          <p
            aria-live="polite"
            className="justify-self-start rounded-full border border-ink/10 bg-white px-4 py-2 text-xs font-semibold text-ink/60 shadow-soft lg:justify-self-end"
          >
            {filtered.length} of {products.length} products
          </p>
        </div>

        <div className="mt-8 rounded-3xl border border-ink/5 bg-white p-4 shadow-soft sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink/35"
                aria-hidden
              />
              <label htmlFor="product-search" className="sr-only">
                Search products
              </label>
              <input
                id="product-search"
                type="text"
                value={query}
                onChange={(event) => setParam('q', event.target.value)}
                placeholder="Search breads and biscuits"
                enterKeyHint="search"
                className="h-12 w-full rounded-full border border-ink/10 bg-mist/60 pl-11 pr-11 text-sm text-ink placeholder:text-ink/35 focus:border-accent/30 focus:bg-white focus:outline-none focus:ring-2 focus:ring-aqua/50"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setParam('q', '')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-ink/40 transition-colors hover:bg-ink/5 hover:text-ink"
                >
                  <X className="size-4" aria-hidden />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="product-sort" className="sr-only">
                Sort products
              </label>
              <div className="relative flex-1 sm:flex-none">
                <select
                  id="product-sort"
                  value={sort}
                  onChange={(event) => setParam('sort', event.target.value)}
                  className="h-12 w-full appearance-none rounded-full border border-ink/10 bg-mist/60 pl-4 pr-10 text-sm font-medium text-ink focus:border-accent/30 focus:bg-white focus:outline-none focus:ring-2 focus:ring-aqua/50 sm:w-auto"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-ink/40"
                  aria-hidden
                />
              </div>
              {hasFilters && (
                <Button variant="ghost" size="sm" onClick={reset} className="shrink-0">
                  Reset
                </Button>
              )}
            </div>
          </div>

          <div className="mt-4 grid gap-3 border-t border-ink/5 pt-4 sm:grid-cols-2">
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Filter by category"
            >
              <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.16em] text-ink/35">
                Category
              </span>
              <FilterPill active={category === 'all'} onClick={() => setParam('category', 'all')}>
                All
              </FilterPill>
              <FilterPill active={category === 'Bread'} onClick={() => setParam('category', 'bread')}>
                Bread
              </FilterPill>
              <FilterPill
                active={category === 'Biscuits'}
                onClick={() => setParam('category', 'biscuits')}
              >
                Biscuits
              </FilterPill>
            </div>

            <div
              className="flex flex-wrap items-center gap-2 sm:justify-end"
              role="group"
              aria-label="Filter by brand"
            >
              <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.16em] text-ink/35">
                Brand
              </span>
              <FilterPill active={brandId === 'all'} onClick={() => setParam('brand', 'all')}>
                All
              </FilterPill>
              {brands.map((brand) => (
                <FilterPill
                  key={brand.id}
                  active={brandId === brand.id}
                  onClick={() => setParam('brand', brand.id)}
                >
                  {brand.name}
                </FilterPill>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="container-x pb-20 pt-8">
        {filtered.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-ink/5 bg-white p-10 text-center shadow-soft sm:p-16">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-accent/10 text-accent">
              <Search className="size-6" aria-hidden />
            </span>
            <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight text-ink">
              No products match your filters.
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink/55">
              Try a different search or clear the filters to see the full range.
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button onClick={reset}>Clear filters</Button>
              {missingProductHref && (
                <a
                  href={missingProductHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-accent hover:underline"
                >
                  Ask us on WhatsApp
                </a>
              )}
            </div>
          </div>
        )}

        <p className="mt-10 text-center text-sm text-ink/50">
          Looking for a pack size or quantity that is not listed?{' '}
          {packSizeHref && (
            <a
              href={packSizeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-accent hover:underline"
            >
              Message us on WhatsApp
            </a>
          )}
          .
        </p>
      </div>
    </section>
  )
}

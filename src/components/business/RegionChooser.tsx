import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { businessDisplayName, regionsForBusiness, type Business } from '@/data/businesses'

export function RegionChooser({
  business,
  hrefForSlug,
}: {
  business: Business
  hrefForSlug: (slug: string) => string
}) {
  return (
    <div className="flex flex-wrap justify-center gap-4">
      {regionsForBusiness(business).map(({ branch, slug }) => (
        <Link
          key={slug}
          to={hrefForSlug(slug)}
          className="group flex w-full max-w-md flex-1 basis-80 items-center justify-between gap-4 rounded-[1.75rem] border border-wine/10 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold/40 hover:shadow-lifted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-8"
        >
          <span>
            <span className="block font-display text-2xl font-semibold tracking-tight text-charcoal transition-colors group-hover:text-wine">
              {branch.city}
            </span>
            <span className="mt-1 block text-sm text-charcoal/60">
              {businessDisplayName(business)}
            </span>
          </span>
          <span
            aria-hidden
            className="grid size-11 shrink-0 place-items-center rounded-full border border-wine/10 bg-ivory text-wine transition-colors group-hover:bg-wine group-hover:text-ivory"
          >
            <ArrowRight className="size-5" aria-hidden />
          </span>
        </Link>
      ))}
    </div>
  )
}

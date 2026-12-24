import { ArrowUpRight } from 'lucide-react'
import { type Business } from '@/data/businesses'
import { siteUrl } from '@/lib/site'

function displayTitle(business: Business): string {
  return business.slug === 'big-dad-bakery-warri'
    ? 'Gezeora Commercial Enterprise (Bakery And Confectioneries)'
    : 'Gezeora Commercial Enterprise (Rice Depot)'
}

export function BusinessContactCard({ business }: { business: Business }) {
  return (
    <a
      href={siteUrl(
        business.slug === 'big-dad-bakery-warri' ? 'bakery' : 'rice',
        '/contact',
      )}
      className="group flex h-full flex-col rounded-[1.75rem] border border-wine/10 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold/40 hover:shadow-lifted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-8"
    >
      <span className="flex items-start justify-between gap-4">
        <span className="font-display text-xl font-semibold leading-tight tracking-tight text-charcoal transition-colors group-hover:text-wine sm:text-2xl">
          {displayTitle(business)}
        </span>
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full border border-wine/10 bg-ivory text-wine transition-colors group-hover:bg-wine group-hover:text-ivory"
        >
          <ArrowUpRight className="size-4" aria-hidden />
        </span>
      </span>
    </a>
  )
}

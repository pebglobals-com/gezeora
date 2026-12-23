import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export interface Crumb {
  label: string
  to?: string
}

export function Breadcrumbs({
  items,
  omitHome = false,
}: {
  items: Crumb[]
  omitHome?: boolean
}) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <ol className="flex flex-wrap items-center gap-1.5 text-ink/50">
        {!omitHome && (
          <li>
            <Link to="/" className="transition-colors hover:text-accent">
              Home
            </Link>
          </li>
        )}
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
            {(index > 0 || !omitHome) && (
              <ChevronRight className="size-3.5 text-ink/30" aria-hidden />
            )}
            {item.to ? (
              <Link to={item.to} className="transition-colors hover:text-accent">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-medium text-ink/75">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

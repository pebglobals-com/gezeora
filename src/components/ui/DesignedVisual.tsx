import type { Business } from '@/data/businesses'
import { getBusinessVisuals } from '@/data/images'
import { BusinessIconMark } from '@/components/ui/BusinessIcon'
import { cn } from '@/lib/utils'

interface DesignedVisualProps {
  business: Business
  className?: string
  showPhoto?: boolean
  iconClassName?: string
  label?: string | null
}

export function DesignedVisual({
  business,
  className,
  showPhoto = true,
  iconClassName,
  label,
}: DesignedVisualProps) {
  const visuals = showPhoto ? getBusinessVisuals(business) : []
  const photo = visuals[0]

  if (photo) {
    return (
      <div className={cn('relative overflow-hidden bg-ink', className)}>
        <img
          src={photo.src}
          srcSet={photo.srcSet}
          sizes={photo.sizes}
          width={photo.width}
          height={photo.height}
          alt={photo.alt || business.shortName}
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent"
        />
      </div>
    )
  }

  return (
    <div
      className={cn(
        'relative isolate overflow-hidden bg-gradient-to-br from-accent via-accent/85 to-accent-2',
        className,
      )}
      role="img"
      aria-label={label ?? `${business.shortName} brand graphic`}
    >
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.16] bg-grid-soft"
        style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.5) 1px, transparent 1px)' }}
      />
      <div
        aria-hidden
        className="absolute -right-10 -top-10 size-52 rounded-full border border-white/25"
      />
      <div
        aria-hidden
        className="absolute -bottom-16 -left-10 size-64 rounded-full border border-white/20"
      />
      <div className="absolute inset-0 grid place-items-center">
        <BusinessIconMark
          name={business.icon}
          className={cn('size-[45%] max-h-40 min-h-16 text-white/85', iconClassName)}
        />
      </div>
      {label && (
        <span className="absolute bottom-4 left-5 text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
          {label}
        </span>
      )}
    </div>
  )
}

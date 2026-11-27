import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

interface RatingStarsProps {
  rating: number
  className?: string
  starClassName?: string
}

export function RatingStars({ rating, className, starClassName = 'size-4' }: RatingStarsProps) {
  const clamped = Math.max(0, Math.min(5, rating))
  const percent = (clamped / 5) * 100

  return (
    <span
      role="img"
      aria-label={`${clamped} out of 5 stars`}
      className={cn('relative inline-flex', className)}
    >
      <span className="flex items-center gap-0.5" aria-hidden>
        {Array.from({ length: 5 }).map((_, index) => (
          <Star key={index} className={cn(starClassName, 'text-ink/15')} />
        ))}
      </span>
      <span
        className="absolute inset-y-0 left-0 overflow-hidden"
        style={{ width: `${percent}%` }}
        aria-hidden
      >
        <span className="flex w-max items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, index) => (
            <Star key={index} className={cn(starClassName, 'fill-sun text-sun')} />
          ))}
        </span>
      </span>
    </span>
  )
}

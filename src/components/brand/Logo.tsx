import { Link } from 'react-router-dom'
import { SmartImage } from '@/components/ui/SmartImage'
import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
  imgClassName?: string
  priority?: boolean
}

export function Logo({ className, imgClassName, priority = false }: LogoProps) {
  return (
    <Link
      to="/"
      aria-label="Gezeora — home"
      className={cn(
        'inline-flex items-center rounded-2xl border border-ink/5 bg-white px-3 py-2 shadow-soft',
        className,
      )}
    >
      <SmartImage
        imageKey="logo/gezeora-logo-primary"
        alt="Gezeora"
        priority={priority}
        sizes="180px"
        className={cn('h-8 w-auto sm:h-9', imgClassName)}
      />
    </Link>
  )
}

import { Croissant, Wheat, type LucideIcon } from 'lucide-react'
import type { BusinessIcon } from '@/data/businesses'

const icons: Record<BusinessIcon, LucideIcon> = {
  bread: Croissant,
  rice: Wheat,
}

export function BusinessIconMark({
  name,
  className,
}: {
  name: BusinessIcon
  className?: string
}) {
  const Icon = icons[name]
  return <Icon className={className} aria-hidden />
}

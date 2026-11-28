import { Croissant, Fish, Truck, Wheat, type LucideIcon } from 'lucide-react'
import type { BusinessIcon } from '@/data/businesses'

const icons: Record<BusinessIcon, LucideIcon> = {
  bread: Croissant,
  rice: Wheat,
  fish: Fish,
  truck: Truck,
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

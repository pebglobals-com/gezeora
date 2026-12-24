import { RegionContactPage } from '@/pages/RegionContact'
import { riceHref } from '@/data/rice'
import type { Business } from '@/data/businesses'

export function RiceRegionContact({ business }: { business: Business }) {
  return (
    <RegionContactPage
      business={business}
      backHref={riceHref(business, '/contact')}
      satelliteMap
      tone="cream"
    />
  )
}

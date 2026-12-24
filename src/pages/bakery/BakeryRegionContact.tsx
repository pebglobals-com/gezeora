import { RegionContactPage } from '@/pages/RegionContact'
import { bakery, bakeryHref } from '@/data/bakery'

export default function BakeryRegionContact() {
  return (
    <RegionContactPage
      business={bakery}
      backHref={bakeryHref('/contact')}
      satelliteMap
    />
  )
}

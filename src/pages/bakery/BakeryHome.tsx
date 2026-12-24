import { AboutTeaser } from '@/sections/home/AboutTeaser'
import { BrandShowcase } from '@/sections/home/BrandShowcase'
import { CoreValues } from '@/sections/home/CoreValues'
import { FeaturedProducts } from '@/sections/home/FeaturedProducts'
import { FinalCTA } from '@/sections/home/FinalCTA'
import { BakeryGalleryCircular } from '@/sections/home/BakeryGalleryCircular'
import { Hero } from '@/sections/home/Hero'
import { HowOrdering } from '@/sections/home/HowOrdering'
import { MissionVision } from '@/sections/home/MissionVision'
import { RatingBlock } from '@/sections/home/RatingBlock'
import { TrustStrip } from '@/sections/home/TrustStrip'
import { VideoAd } from '@/sections/home/VideoAd'
import { VisitUs } from '@/sections/home/VisitUs'
import { WholesaleBanner } from '@/sections/home/WholesaleBanner'
import { bakery } from '@/data/bakery'
import { businessDisplayName } from '@/data/businesses'
import { useSeo } from '@/hooks/useSeo'

export default function BakeryHome() {
  useSeo({
    title: `${businessDisplayName(bakery)} — Fresh bread baked every day`,
    description:
      'Big Dad, D-Boss, Gezeora Whole Wheat, 12 Hours Rich Tea Bread and Rich Dad breads from Gezeora Commercial Enterprise Bakery. Choose your size and order on WhatsApp.',
  })

  return (
    <>
      <Hero />
      <TrustStrip />
      <VideoAd />
      <BrandShowcase />
      <FeaturedProducts />
      <AboutTeaser />
      <MissionVision />
      <CoreValues />
      <HowOrdering />
      <WholesaleBanner />
      <BakeryGalleryCircular />
      <RatingBlock />
      <VisitUs />
      <FinalCTA />
    </>
  )
}

import { usePageTitle } from '@/hooks/usePageTitle'
import { Hero } from '@/sections/home/Hero'
import { TrustStrip } from '@/sections/home/TrustStrip'
import { VideoAd } from '@/sections/home/VideoAd'
import { BrandShowcase } from '@/sections/home/BrandShowcase'
import { FeaturedProducts } from '@/sections/home/FeaturedProducts'
import { AboutTeaser } from '@/sections/home/AboutTeaser'
import { MissionVision } from '@/sections/home/MissionVision'
import { CoreValues } from '@/sections/home/CoreValues'
import { HowOrdering } from '@/sections/home/HowOrdering'
import { WholesaleBanner } from '@/sections/home/WholesaleBanner'
import { GalleryPreview } from '@/sections/home/GalleryPreview'
import { RatingBlock } from '@/sections/home/RatingBlock'
import { VisitUs } from '@/sections/home/VisitUs'
import { FinalCTA } from '@/sections/home/FinalCTA'

export default function Home() {
  usePageTitle(
    'Gezeora Commercial Enterprises Nigeria — Fresh Bread & Baked Products in Warri',
  )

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
      <GalleryPreview />
      <RatingBlock />
      <VisitUs />
      <FinalCTA />
    </>
  )
}

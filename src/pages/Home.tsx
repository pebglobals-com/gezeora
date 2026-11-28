import { useSeo } from '@/hooks/useSeo'
import { BusinessShowcase } from '@/sections/group/BusinessShowcase'
import { EnquirySection } from '@/sections/group/EnquirySection'
import { FeaturedVideo } from '@/sections/group/FeaturedVideo'
import { GroupHero } from '@/sections/group/GroupHero'
import { IntroSection } from '@/sections/group/IntroSection'
import { OperatingCities } from '@/sections/group/OperatingCities'
import { PillarsSection } from '@/sections/group/PillarsSection'
import { StatsStrip } from '@/sections/group/StatsStrip'
import { ValuesStrip } from '@/sections/group/ValuesStrip'
import { WhySection } from '@/sections/group/WhySection'

export default function Home() {
  useSeo({
    title: 'Gezeora Commercial Enterprises Nigeria — Six businesses, two cities',
    description:
      'Gezeora Commercial Enterprises Nigeria brings together six businesses in Warri and Port Harcourt, producing healthy food products and offering exceptional services.',
  })

  return (
    <>
      <GroupHero />
      <IntroSection />
      <StatsStrip />
      <BusinessShowcase />
      <PillarsSection />
      <ValuesStrip />
      <FeaturedVideo />
      <OperatingCities />
      <WhySection />
      <EnquirySection />
    </>
  )
}

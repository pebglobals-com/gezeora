import { group } from '@/data/group'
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
import { WhatWeDo } from '@/sections/group/WhatWeDo'
import { WhySection } from '@/sections/group/WhySection'

export default function Home() {
  useSeo({
    title: 'Gezeora Commercial Enterprises Nigeria — Six businesses, nationwide coverage',
    description: group.metaDescription,
  })

  return (
    <>
      <GroupHero />
      <IntroSection />
      <WhatWeDo />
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

import { ArrowRight } from 'lucide-react'
import { HeroGallery } from '@/components/hero/HeroGallery'
import { ButtonAnchor } from '@/components/ui/Button'
import { group } from '@/data/group'
import { officePhotos } from '@/data/office'

export function GroupHero() {
  return (
    <HeroGallery
      photos={officePhotos}
      eyebrow={group.name}
      headline={
        <>
          One group.
          <br />
          <span className="text-gold-light">Quality in everything.</span>
        </>
      }
      text={group.shortDescription}
      actions={
        <ButtonAnchor
          href="#businesses"
          variant="ivory"
          size="lg"
          className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-light"
        >
          Our Businesses
          <ArrowRight className="size-4" aria-hidden />
        </ButtonAnchor>
      }
    />
  )
}

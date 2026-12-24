import { ArrowRight, Clock3, MessageCircle } from 'lucide-react'
import { HeroGallery } from '@/components/hero/HeroGallery'
import { ButtonLink, buttonStyles } from '@/components/ui/Button'
import { RatingStars } from '@/components/ui/RatingStars'
import { bakery, bakeryHref } from '@/data/bakery'
import { businessDisplayName } from '@/data/businesses'
import { bakeryHeroPhotos } from '@/data/bakery-hero-photos'
import { WhatsAppRegionButton } from '@/components/whatsapp/WhatsAppRegionButton'
import {
  BAKERY_HEADER_H,
  BAKERY_HEADER_H_NARROW,
} from '@/components/layout/BusinessLayout'

export function Hero() {
  const rating = bakery.rating
  const orderMessage = `Hello ${businessDisplayName(bakery)}, I would like to place an order.`
  return (
    <HeroGallery
      photos={bakeryHeroPhotos}
      eyebrow="Gezeora Bakery"
      headline={
        <>
          Good bread.
          <br />
          <span className="text-gold-light">Honest standards.</span>
        </>
      }
      text="From Big Dad and D-Boss loaves to 12 Hours Rich Tea Bread, Whole Wheat and the Rich Dad range, we bake favourites for homes and retailers across Nigeria."
      actions={
        <div className="flex flex-col gap-3 sm:flex-row min-[1180px]:flex-wrap">
          <ButtonLink
            to={bakeryHref('/shop')}
            variant="ivory"
            size="lg"
            className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-light"
          >
            Explore the range
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
          <WhatsAppRegionButton
            business={bakery}
            message={orderMessage}
            className={buttonStyles(
              'outlineLight',
              'lg',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-light',
            )}
          >
            <MessageCircle className="size-4" aria-hidden />
            Order on WhatsApp
          </WhatsAppRegionButton>
        </div>
      }
      details={
        rating ? (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="flex items-center gap-2.5">
              <RatingStars rating={rating.value} />
              <span className="text-sm text-ivory/85">
                <strong className="font-semibold text-ivory">{rating.value}</strong> from{' '}
                {rating.reviewCount} reviews
              </span>
            </div>
            <span aria-hidden className="hidden h-4 w-px bg-ivory/25 sm:block" />
            <p className="flex items-center gap-1.5 text-sm text-ivory/85">
              <Clock3 className="size-4 text-gold-light" aria-hidden />
              Open daily · 8AM–6PM
            </p>
          </div>
        ) : undefined
      }
      sizes="(min-width: 1180px) 75vw, 100vw"
      mobileFit="cover"
      headerOffsetPx={BAKERY_HEADER_H}
      narrowHeaderOffsetPx={BAKERY_HEADER_H_NARROW}
      minHeightPx={460}
      panelGrow
    />
  )
}

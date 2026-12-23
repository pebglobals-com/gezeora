import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Maximize2 } from 'lucide-react'
import { CircularGallery } from '@/components/gallery/CircularGallery'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Lightbox } from '@/components/ui/Lightbox'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { bakeryHref } from '@/data/bakery'
import { galleryImages } from '@/data/gallery'

// Best bakery shots for the home circular gallery: bread displays, crates,
// packs and production (deduped by image key; the clean stainless oven is
// included, no third-party branding).
const CIRCULAR_KEYS = [
  'hero/big-dad-dboss-bread-display',
  'hero/big-dad-bread-crate-display',
  'products/d-boss/d-boss-family-bread-landscape',
  'production/stainless-steel-rotary-oven',
  'products/collection/big-dad-bread-package-collection',
  'hero/colorful-bakery-crates-display',
  'products/big-dad/big-dad-bread-pyramid-display',
  'products/12-hours-rich-tea/twelve-hours-rich-tea-loaf-landscape',
  'hero/big-dad-bread-loaf-lineup',
  'gallery/colorful-bread-crates-closeup',
  'production/bakery-mixers-with-flour',
  'products/whole-wheat/gezeora-whole-wheat-bread-landscape',
]

const circularPhotos = CIRCULAR_KEYS.flatMap((key) => {
  const found = galleryImages.find((item) => item.image === key)
  return found ? [found] : []
})

export function BakeryGalleryCircular() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  return (
    <section id="gallery" className="section-y overflow-hidden bg-white">
      <div className="container-x">
        <SectionHeading
          tone="heritage"
          eyebrow="Gallery"
          title={
            <>
              A look inside <span className="text-wine">our bakery.</span>
            </>
          }
          description={`${galleryImages.length} photos of the breads we bake, the packs we fill and the equipment behind them.`}
          action={
            <div className="flex flex-wrap gap-3">
              <Button variant="ivory" onClick={() => setLightboxIndex(activeIndex)}>
                Open gallery
                <Maximize2 className="size-4" aria-hidden />
              </Button>
              <ButtonLink to={bakeryHref('/gallery')} variant="ghost">
                Full gallery
              </ButtonLink>
            </div>
          }
        />

        <div className="mt-8">
          <CircularGallery
            items={circularPhotos}
            label="Gezeora bakery gallery"
            onOpen={setLightboxIndex}
            onActiveChange={setActiveIndex}
          />
        </div>
      </div>

      <AnimatePresence>
        {lightboxIndex !== null && (
          <Lightbox
            key="bakery-circular-lightbox"
            items={circularPhotos}
            index={lightboxIndex}
            onClose={() => setLightboxIndex(null)}
            onIndexChange={setLightboxIndex}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

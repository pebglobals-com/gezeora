import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, ChevronUp, Maximize2 } from 'lucide-react'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Lightbox } from '@/components/ui/Lightbox'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { SmartImage } from '@/components/ui/SmartImage'
import { bakeryHref } from '@/data/bakery'
import { galleryImages } from '@/data/gallery'
import { fadeUp, stagger, viewportOnce } from '@/lib/motion'
import { cn } from '@/lib/utils'

const PREVIEW_COUNT = 9

export function GalleryPreview() {
  const [active, setActive] = useState<number | null>(null)
  const [showAll, setShowAll] = useState(false)
  const visibleImages = showAll ? galleryImages : galleryImages.slice(0, PREVIEW_COUNT)

  return (
    <section id="gallery" className="section-y bg-white">
      <div className="container-x">
        <SectionHeading
          eyebrow="Gallery"
          title={
            <>
              A look inside <span className="text-gradient">our bakery.</span>
            </>
          }
          description={`${galleryImages.length} photos of the breads we bake, the packs we fill and the equipment behind them.`}
          action={
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" onClick={() => setActive(0)}>
                Open gallery
                <Maximize2 className="size-4" aria-hidden />
              </Button>
              <ButtonLink to={bakeryHref('/gallery')} variant="ghost">
                Full gallery
              </ButtonLink>
            </div>
          }
        />

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3"
        >
          {visibleImages.map((image, index) => {
            const isFeature = index === 0
            const isWide = index === visibleImages.length - 1

            return (
              <motion.button
                key={image.image}
                variants={fadeUp}
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Open image: ${image.caption}`}
                className={cn(
                  'group relative h-full overflow-hidden rounded-2xl border border-ink/5 bg-mist text-left shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aqua focus-visible:ring-offset-2',
                  isFeature && 'col-span-2 lg:col-span-2 lg:row-span-2',
                  isWide && 'col-span-2 lg:col-span-1',
                )}
              >
                <div
                  className={cn(
                    'relative overflow-hidden',
                    isFeature ? 'aspect-[4/3] lg:aspect-auto lg:h-full' : 'aspect-[4/3]',
                  )}
                >
                  <SmartImage
                    imageKey={image.image}
                    alt={image.alt}
                    sizes={
                      isFeature
                        ? '(min-width: 1024px) 62vw, 100vw'
                        : '(min-width: 1024px) 31vw, 50vw'
                    }
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent"
                  />
                  <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-4">
                    <span className="text-sm font-medium text-white">{image.caption}</span>
                    <span className="grid size-8 shrink-0 place-items-center rounded-full border border-white/25 bg-white/10 text-white opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100">
                      <Maximize2 className="size-3.5" aria-hidden />
                    </span>
                  </span>
                </div>
              </motion.button>
            )
          })}
        </motion.div>

        {galleryImages.length > PREVIEW_COUNT && (
          <div className="mt-8 flex justify-center">
            <Button variant="secondary" onClick={() => setShowAll((value) => !value)}>
              {showAll ? 'Show fewer photos' : `Show all ${galleryImages.length} photos`}
              {showAll ? (
                <ChevronUp className="size-4" aria-hidden />
              ) : (
                <ChevronDown className="size-4" aria-hidden />
              )}
            </Button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {active !== null && (
          <Lightbox
            key="gallery-lightbox"
            items={galleryImages}
            index={active}
            onClose={() => setActive(null)}
            onIndexChange={setActive}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

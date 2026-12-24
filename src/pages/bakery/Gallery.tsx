import { motion } from 'framer-motion'
import { PageHero } from '@/components/ui/PageHero'
import { bakery, bakeryHref } from '@/data/bakery'
import { businessDisplayName, businessShortDisplayName } from '@/data/businesses'
import { galleryImages } from '@/data/gallery'
import { useSeo } from '@/hooks/useSeo'
import { easeOut } from '@/lib/motion'
import { GalleryPreview } from '@/sections/home/GalleryPreview'

export default function Gallery() {
  useSeo({
    title: `Gallery · ${businessDisplayName(bakery)}`,
    description: `Photos of bread, packaging and production equipment from ${businessDisplayName(bakery)}.`,
  })

  return (
    <>
      <PageHero
        tone="heritage"
        omitHomeCrumb
        eyebrow="Gallery"
        title="Inside our bakery."
        description={`${galleryImages.length} photos of the breads we bake, the packs we fill and the equipment behind them.`}
        crumbs={[
          { label: businessShortDisplayName(bakery), to: bakeryHref() },
          { label: 'Gallery' },
        ]}
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, ease: easeOut }}
      >
        <GalleryPreview />
      </motion.div>
    </>
  )
}

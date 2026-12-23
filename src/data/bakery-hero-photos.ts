import imageData from '@/data/image-data.json'
import type { HeroGalleryPhoto } from '@/components/hero/HeroGallery'

interface Variant {
  w: number
  h: number
  src: string
}

interface ImageRecord {
  width: number
  height: number
  variants: Variant[]
}

const catalogue = imageData as Record<string, ImageRecord>

function photo(
  key: string,
  alt: string,
  focalPoint: string,
): HeroGalleryPhoto {
  const record = catalogue[key]
  if (!record) throw new Error(`Missing bakery hero image: ${key}`)
  const largest = record.variants[record.variants.length - 1]
  return {
    src: largest.src,
    srcSet: record.variants.map((variant) => `${variant.src} ${variant.w}w`).join(', '),
    width: record.width,
    height: record.height,
    alt,
    focalPoint,
  }
}

export const bakeryHeroPhotos: HeroGalleryPhoto[] = [
  photo(
    'hero/big-dad-dboss-bread-display',
    'Pyramid stack of Big Dad, D-Boss and 12 Hours bread packs in red, orange and yellow wrappers',
    '50% 50%',
  ),
  photo(
    'hero/big-dad-bread-crate-display',
    'Red crate filled with ten Big Dad bread packs arranged in two rows',
    '50% 50%',
  ),
  photo(
    'hero/big-dad-bread-loaf-lineup',
    'Four Big Dad bread loaves in a row showing the smallest to the largest size',
    '50% 50%',
  ),
  photo(
    'products/big-dad/big-dad-bread-pyramid-display',
    'Pyramid of four Big Dad bread loaves, smallest on top and largest at the base',
    '50% 50%',
  ),
  photo(
    'hero/colorful-bakery-crates-display',
    'Stacked blue, yellow and green bakery crates filled with Big Dad and D-Boss bread packs',
    '50% 45%',
  ),
]

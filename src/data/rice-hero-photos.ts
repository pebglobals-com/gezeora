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

function photo(key: string, alt: string, focalPoint: string): HeroGalleryPhoto {
  const record = catalogue[key]
  if (!record) throw new Error(`Missing rice hero image: ${key}`)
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

export const riceHeroPhotos: HeroGalleryPhoto[] = [
  photo(
    'rice-depot-warri/warehouse/warehouse-towering-aisle',
    'Towering stacks of Pride of Africa and KWIK rice bags lining an aisle in the Gezeora rice depot warehouse in Warri',
    '50% 50%',
  ),
  photo(
    'rice-depot-warri/warehouse/warehouse-maya-stockpile',
    'Wall of green and yellow Mango parboiled rice bags stacked floor to ceiling in the Gezeora rice depot warehouse in Warri',
    '50% 50%',
  ),
  photo(
    'rice-depot-warri/warehouse/warehouse-organized-stacks',
    'Stacks of Savannah Premium blue and white rice bags beside green and yellow Mango bags in the Gezeora rice depot warehouse in Warri',
    '50% 50%',
  ),
  photo(
    'rice-depot-warri/warehouse/warehouse-four-panels',
    'Four-panel view of Savannah Premium, Golden Harvest, Mango and FaL Gold rice bag stacks in the Gezeora rice depot warehouse in Warri',
    '50% 50%',
  ),
]

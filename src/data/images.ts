import imageData from '@/data/image-data.json'
import photoManifest from '@/data/business-photos.json'
import type { Business } from '@/data/businesses'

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

const keyAlt: Record<string, string> = {
  'hero/colorful-bakery-crates-display': 'Colorful bakery crates filled with bread',
  'hero/stacked-designer-bread-packs':
    'D-Boss Family Bread, Big Dad, Big Dad Milk Bread and 12 Hours bread packs stacked in two rows',
  'hero/bread-brand-collection-banner': 'Gezeora bread brand collection',
  'hero/big-dad-dboss-bread-display': 'Display of Big Dad and D-Boss bread packs',
  'hero/big-dad-bread-crate-display': 'Red crate filled with Big Dad bread',
  'products/collection/big-dad-bread-package-collection':
    'Assortment of Gezeora bakery bread packs',
  'production/bakery-mixers-with-flour': 'Industrial mixers filled with flour',
}

const manifest = photoManifest as Record<string, string[]>

export interface VisualAsset {
  src: string
  srcSet?: string
  sizes?: string
  width?: number
  height?: number
  alt: string
}

export function getBusinessPhotos(folder: string | null): VisualAsset[] {
  if (!folder) return []
  return (manifest[folder] ?? []).map((src) => ({ src, alt: '' }))
}

export function getCatalogueVisual(key: string): VisualAsset | null {
  const record = catalogue[key]
  if (!record?.variants?.length) return null
  const largest = record.variants[record.variants.length - 1]
  return {
    src: largest.src,
    srcSet: record.variants.map((variant) => `${variant.src} ${variant.w}w`).join(', '),
    sizes: '(max-width: 768px) 100vw, 50vw',
    width: record.width,
    height: record.height,
    alt: keyAlt[key] ?? '',
  }
}

export function getBusinessVisuals(business: Business): VisualAsset[] {
  const photos = getBusinessPhotos(business.images.folder)
  if (photos.length > 0) {
    return photos.map((photo, index) => ({
      ...photo,
      alt: photo.alt || `${business.shortName} photograph ${index + 1}`,
    }))
  }

  return business.images.keys
    .map((key) => {
      const visual = getCatalogueVisual(key)
      return visual ? { ...visual, alt: visual.alt || business.images.alt } : null
    })
    .filter((visual): visual is VisualAsset => visual !== null)
}

export function hasBusinessPhotos(folder: string | null): boolean {
  return getBusinessPhotos(folder).length > 0
}

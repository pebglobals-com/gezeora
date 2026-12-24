import type { GalleryImage } from '@/data/gallery'

/** Stable cart/API product id for a rice brand photo (matches the seeded rice_products ids). */
export function riceBrandId(image: string): string {
  return image.split('/').pop() ?? image
}

function brandAlt(name: string) {
  return `${name} rice bag stocked at the Gezeora Commercial Enterprise Rice Depot`
}

export const riceBrands: GalleryImage[] = [
  {
    image: 'rice-depot-warri/brands/african-king-nigerian-rice',
    alt: brandAlt("Kiura's African King"),
    caption: "African King (Kiura's)",
  },
  {
    image: 'rice-depot-warri/brands/amarava-nigerian-parboiled-rice',
    alt: brandAlt('Amarava'),
    caption: 'Amarava',
  },
  {
    image: 'rice-depot-warri/brands/ando-parboiled-rice',
    alt: brandAlt('Ando'),
    caption: 'Ando',
  },
  {
    image: 'rice-depot-warri/brands/bua-parboiled-rice',
    alt: brandAlt('BUA'),
    caption: 'BUA',
  },
  {
    image: 'rice-depot-warri/brands/dabo-parboiled-rice',
    alt: brandAlt('DABO'),
    caption: 'DABO',
  },
  {
    image: 'rice-depot-warri/brands/fal-gold-nigerian-rice',
    alt: brandAlt('FaL Gold'),
    caption: 'FaL Gold',
  },
  {
    image: 'rice-depot-warri/brands/golden-harvest-xtra-long-rice',
    alt: brandAlt('Golden Harvest'),
    caption: 'Golden Harvest',
  },
  {
    image: 'rice-depot-warri/brands/hulhulde-golden-rice',
    alt: brandAlt('Hulhulde Golden Rice'),
    caption: 'Hulhulde Golden Rice',
  },
  {
    image: 'rice-depot-warri/brands/jina-gold-premium-rice',
    alt: brandAlt('Jina Gold'),
    caption: 'Jina Gold',
  },
  {
    image: 'rice-depot-warri/brands/kiaras-borgu-rice',
    alt: brandAlt("Kiara's Borgu"),
    caption: "Kiara's Borgu",
  },
  {
    image: 'rice-depot-warri/brands/kwik-parboiled-rice',
    alt: brandAlt('KWIK'),
    caption: 'KWIK',
  },
  {
    image: 'rice-depot-warri/brands/mango-parboiled-rice',
    alt: brandAlt('Mango'),
    caption: 'Mango',
  },
  {
    image: 'rice-depot-warri/brands/ogarice-nigerian-parboiled-rice',
    alt: brandAlt('Ogarice'),
    caption: 'Ogarice',
  },
  {
    image: 'rice-depot-warri/brands/pretty-lady-premium-rice',
    alt: brandAlt('Pretty Lady'),
    caption: 'Pretty Lady',
  },
  {
    image: 'rice-depot-warri/brands/sunvalley-parboiled-rice',
    alt: brandAlt('Sunvalley'),
    caption: 'Sunvalley',
  },
  {
    image: 'rice-depot-warri/brands/white-pearl-nigerian-rice',
    alt: brandAlt('White Pearl'),
    caption: 'White Pearl',
  },
  {
    image: 'rice-depot-warri/brands/wow-king-of-rice',
    alt: brandAlt('WOW King of Rice'),
    caption: 'WOW King of Rice',
  },
]

export const riceWarehouse: GalleryImage[] = [
  {
    image: 'rice-depot-warri/warehouse/warehouse-maya-stockpile',
    alt: 'Maya parboiled rice bags stacked in the Gezeora rice depot warehouse',
    caption: 'Maya rice stockpile',
  },
  {
    image: 'rice-depot-warri/warehouse/warehouse-organized-stacks',
    alt: 'Stacks of Savannah Premium and Maya parboiled rice bags in the Gezeora rice depot warehouse',
    caption: 'Savannah Premium and Maya stacks',
  },
  {
    image: 'rice-depot-warri/warehouse/warehouse-four-panels',
    alt: 'Four views of Golden Harvest, Amarava and FaL Gold rice bag stacks in the Gezeora rice depot warehouse',
    caption: 'Four warehouse views',
  },
  {
    image: 'rice-depot-warri/warehouse/warehouse-towering-aisle',
    alt: 'Towering stacks of Pride of Africa and KWIK rice bags in the Gezeora rice depot warehouse',
    caption: 'Pride of Africa and KWIK aisle',
  },
]

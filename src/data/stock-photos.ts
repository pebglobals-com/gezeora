export type StockPhoto = {
  src: string
  width: number
  height: number
  alt: string
}

// STOCK PLACEHOLDER - replace with real photo
export const stockPhotos: Record<string, StockPhoto> = {
  'big-dad-bakery-port-harcourt': {
    src: '/images/placeholders/bakery-port-harcourt.webp',
    width: 800,
    height: 500,
    alt: 'Fresh bread loaves in a woven basket',
  },
  'rice-wholesale-port-harcourt': {
    src: '/images/placeholders/rice-depot-port-harcourt.webp',
    width: 800,
    height: 500,
    alt: 'Stacks of white rice bags in a warehouse',
  },
  fishery: {
    src: '/images/placeholders/fishery.webp',
    width: 800,
    height: 500,
    alt: 'Fresh fish displayed at a market',
  },
  haulage: {
    src: '/images/placeholders/haulage.webp',
    width: 800,
    height: 500,
    alt: 'A cargo truck driving along a road',
  },
}

// Set to false when all four real photos are available.
export const showIllustrativeLabels = true

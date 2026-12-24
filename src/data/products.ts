export type BrandName = 'Big Dad' | 'D-Boss' | 'Gezeora' | '12 Hours' | 'Rich Dad'
export type Category = 'Bread'
export type BreadSizeName = 'Small' | 'Medium' | 'Large' | 'Jumbo'

export interface BreadSizeOption {
  id: string
  name: BreadSizeName
  label: string
}

export const BREAD_SIZES = {
  JUMBO_FAMILY: { id: 'jumbo-family', name: 'Jumbo', label: 'Jumbo (Family Size)' },
  LARGE: { id: 'large', name: 'Large', label: 'Large' },
  MEDIUM_SHORT_LARGE: {
    id: 'medium-short-large',
    name: 'Medium',
    label: 'Medium (Short Large)',
  },
  SMALL_CUBE: { id: 'small-cube', name: 'Small', label: 'Small (Cube)' },
  LARGE_SLIM_SLICED: {
    id: 'large-slim-sliced',
    name: 'Large',
    label: 'Large (Slim and Sliced)',
  },
  LARGE_SLICED: { id: 'large-sliced', name: 'Large', label: 'Large (Sliced)' },
  LARGE_UNSLICED: { id: 'large-unsliced', name: 'Large', label: 'Large (Unsliced)' },
} satisfies Record<string, BreadSizeOption>

export interface Product {
  id: string
  slug: string
  name: string
  brand: BrandName
  category: Category
  description: string
  image?: string
  alt?: string
  badges?: string[]
  price: number
  packSize: string | null
  sizes: BreadSizeOption[]
  featured?: boolean
}

export interface Brand {
  id: string
  name: BrandName
  tagline: string
  description: string
  image?: string
  alt: string
  accent: string
}

export const brands: Brand[] = [
  {
    id: 'big-dad',
    name: 'Big Dad',
    tagline: 'Unsliced everyday bread',
    description: 'Big Dad loaves in jumbo, large, medium and small cuts.',
    image: 'products/big-dad/big-dad-bread-pyramid-display',
    alt: 'Unsliced Big Dad bread loaves in branded packaging',
    accent: '#E5260F',
  },
  {
    id: 'd-boss',
    name: 'D-Boss',
    tagline: 'Family and sliced loaves',
    description: 'Family-size and sliced bread made for sharing.',
    image: 'products/d-boss/d-boss-family-bread-portrait',
    alt: 'D-Boss Family Bread pack',
    accent: '#FF9500',
  },
  {
    id: 'gezeora',
    name: 'Gezeora',
    tagline: '100% whole wheat',
    description: 'Whole wheat bread baked with 100% pure wheat.',
    image: 'products/whole-wheat/gezeora-whole-wheat-bread-portrait',
    alt: 'Gezeora Whole Wheat Bread pack',
    accent: '#0A3FBF',
  },
  {
    id: '12-hours',
    name: '12 Hours',
    tagline: 'Rich Tea bread',
    description: 'Rich Tea bread in family and sliced loaves.',
    image: 'products/12-hours-rich-tea/twelve-hours-rich-tea-loaf-portrait',
    alt: '12 Hours Rich Tea bread pack',
    accent: '#22C7F2',
  },
  {
    id: 'rich-dad',
    name: 'Rich Dad',
    tagline: 'Speciality breads',
    description: 'Special, coconut, fruit and potato breads baked fresh every day.',
    image: 'products/rich-dad/rich-dad-bread-package',
    alt: 'Rich Dad Bread sliced loaf in clear packaging with a blue and gold label',
    accent: '#7A3E00',
  },
]

export const products: Product[] = [
  {
    id: 'big-dad-bread',
    slug: 'big-dad-bread',
    name: 'Big Dad Bread',
    brand: 'Big Dad',
    category: 'Bread',
    description: 'All Big Dad loaves are unsliced. Choose jumbo, large, medium or small.',
    image: 'products/big-dad/big-dad-bread-pyramid-display',
    badges: ['Bromate Free', 'Saccharine Free'],
    price: 0,
    packSize: null,
    sizes: [
      BREAD_SIZES.JUMBO_FAMILY,
      BREAD_SIZES.LARGE,
      BREAD_SIZES.MEDIUM_SHORT_LARGE,
      BREAD_SIZES.SMALL_CUBE,
    ],
    featured: true,
  },
  {
    id: 'big-dad-milk-bread',
    slug: 'big-dad-milk-bread',
    name: 'Big Dad Milk Bread',
    brand: 'Big Dad',
    category: 'Bread',
    description: 'Slim and sliced milk bread with a soft, rich crumb.',
    image: 'products/big-dad/big-dad-milk-bread-portrait',
    price: 0,
    packSize: null,
    sizes: [BREAD_SIZES.LARGE_SLIM_SLICED],
  },
  {
    id: 'd-boss-bread',
    slug: 'd-boss-bread',
    name: 'D-Boss Bread',
    brand: 'D-Boss',
    category: 'Bread',
    description: 'Family-size and sliced loaves for everyday meals.',
    image: 'products/d-boss/d-boss-family-bread-portrait',
    price: 0,
    packSize: null,
    sizes: [BREAD_SIZES.JUMBO_FAMILY, BREAD_SIZES.LARGE_SLICED],
    featured: true,
  },
  {
    id: '12-hours-rich-tea-bread',
    slug: '12-hours-rich-tea-bread',
    name: '12 Hours Rich Tea Bread',
    brand: '12 Hours',
    category: 'Bread',
    description: 'Rich Tea bread in family-size and sliced loaves.',
    image: 'products/12-hours-rich-tea/twelve-hours-rich-tea-loaf-portrait',
    price: 0,
    packSize: null,
    sizes: [BREAD_SIZES.JUMBO_FAMILY, BREAD_SIZES.LARGE_SLICED],
    featured: true,
  },
  {
    id: 'gezeora-whole-wheat-bread',
    slug: 'gezeora-whole-wheat-bread',
    name: 'Whole Wheat Bread',
    brand: 'Gezeora',
    category: 'Bread',
    description: 'Sliced whole wheat bread baked with 100% pure wheat.',
    image: 'products/whole-wheat/gezeora-whole-wheat-bread-portrait',
    badges: ['100% Pure Wheat'],
    price: 0,
    packSize: null,
    sizes: [BREAD_SIZES.LARGE_SLICED],
    featured: true,
  },
  {
    id: 'rich-dad-special',
    slug: 'rich-dad-special',
    name: 'Rich Dad Special',
    brand: 'Rich Dad',
    category: 'Bread',
    description: 'Large sliced special bread.',
    image: 'products/rich-dad/rich-dad-bread-package',
    alt: 'Rich Dad Bread sliced loaf in clear packaging with a blue and gold label',
    price: 0,
    packSize: null,
    sizes: [BREAD_SIZES.LARGE_SLICED],
  },
  {
    id: 'rich-dad-coconut',
    slug: 'rich-dad-coconut',
    name: 'Rich Dad Coconut',
    brand: 'Rich Dad',
    category: 'Bread',
    description: 'Large unsliced coconut bread.',
    image: 'products/rich-dad/rich-dad-bread-package',
    alt: 'Rich Dad Bread sliced loaf in clear packaging with a blue and gold label',
    price: 0,
    packSize: null,
    sizes: [BREAD_SIZES.LARGE_UNSLICED],
  },
  {
    id: 'rich-dad-fruit',
    slug: 'rich-dad-fruit',
    name: 'Rich Dad Fruit',
    brand: 'Rich Dad',
    category: 'Bread',
    description: 'Large unsliced fruit bread.',
    image: 'products/rich-dad/rich-dad-bread-package',
    alt: 'Rich Dad Bread sliced loaf in clear packaging with a blue and gold label',
    price: 0,
    packSize: null,
    sizes: [BREAD_SIZES.LARGE_UNSLICED],
  },
  {
    id: 'rich-dad-potato',
    slug: 'rich-dad-potato',
    name: 'Rich Dad Potato',
    brand: 'Rich Dad',
    category: 'Bread',
    description: 'Large unsliced potato bread.',
    image: 'products/rich-dad/rich-dad-bread-package',
    alt: 'Rich Dad Bread sliced loaf in clear packaging with a blue and gold label',
    price: 0,
    packSize: null,
    sizes: [BREAD_SIZES.LARGE_UNSLICED],
  },
]

export const featuredProducts = products.filter((product) => product.featured)

export const categories: Category[] = ['Bread']

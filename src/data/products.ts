export type BrandName = 'Big Dad' | 'D-Boss' | 'Gezeora' | '12 Hours'
export type Category = 'Bread'
export type BreadSize = 'Small' | 'Medium' | 'Large' | 'Jumbo'

export const BREAD_SIZES: BreadSize[] = ['Small', 'Medium', 'Large', 'Jumbo']

export interface Product {
  id: string
  slug: string
  name: string
  brand: BrandName
  category: Category
  description: string
  image?: string
  badges?: string[]
  price: number
  packSize: string | null
  sizes: BreadSize[]
  featured?: boolean
}

export interface Brand {
  id: string
  name: BrandName
  tagline: string
  description: string
  image: string
  alt: string
  accent: string
}

export const brands: Brand[] = [
  {
    id: 'big-dad',
    name: 'Big Dad',
    tagline: 'Premium everyday bread',
    description: 'Soft, dependable loaves for breakfast, lunch and everything in between.',
    image: 'products/big-dad/big-dad-bread-loaf-portrait',
    alt: 'Big Dad bread loaf in branded packaging',
    accent: '#E5260F',
  },
  {
    id: 'd-boss',
    name: 'D-Boss',
    tagline: 'Bold flavour, family size',
    description: 'Generous bread made for sharing around the family table.',
    image: 'products/d-boss/d-boss-family-bread-portrait',
    alt: 'D-Boss Family Bread pack',
    accent: '#FF9500',
  },
  {
    id: 'gezeora',
    name: 'Gezeora',
    tagline: '100% whole wheat',
    description: 'Wholesome whole wheat bread, baked with 100% pure wheat.',
    image: 'products/whole-wheat/gezeora-whole-wheat-bread-portrait',
    alt: 'Gezeora Whole Wheat Bread pack',
    accent: '#0A3FBF',
  },
  {
    id: '12-hours',
    name: '12 Hours',
    tagline: 'Everyday bread',
    description: 'Everyday bread from the 12 Hours range, baked in Warri.',
    image: 'products/12-hours-rich-tea/twelve-hours-rich-tea-loaf-portrait',
    alt: '12 Hours bread pack',
    accent: '#22C7F2',
  },
]

export const products: Product[] = [
  {
    id: 'big-dad-premium-bread',
    slug: 'big-dad-premium-bread',
    name: 'Big Dad Premium Bread',
    brand: 'Big Dad',
    category: 'Bread',
    description: 'A soft, golden premium loaf for breakfast, sandwiches and everyday meals.',
    image: 'products/big-dad/big-dad-bread-loaf-portrait',
    badges: ['Bromate Free', 'Saccharine Free'],
    price: 0,
    packSize: null,
    sizes: [...BREAD_SIZES],
    featured: true,
  },
  {
    id: 'big-dad-lite-bread',
    slug: 'big-dad-lite-bread',
    name: 'Big Dad Lite Bread',
    brand: 'Big Dad',
    category: 'Bread',
    description: 'A lighter everyday loaf, baked for the whole family.',
    price: 0,
    packSize: null,
    sizes: [...BREAD_SIZES],
  },
  {
    id: 'big-dad-milk-bread',
    slug: 'big-dad-milk-bread',
    name: 'Big Dad Milk Bread',
    brand: 'Big Dad',
    category: 'Bread',
    description: 'Soft milk bread with a rich, tender crumb.',
    image: 'products/big-dad/big-dad-milk-bread-portrait',
    price: 0,
    packSize: null,
    sizes: [...BREAD_SIZES],
  },
  {
    id: 'd-boss-premium-bread',
    slug: 'd-boss-premium-bread',
    name: 'D-Boss Premium Bread',
    brand: 'D-Boss',
    category: 'Bread',
    description: 'Bold, satisfying bread for everyday meals.',
    price: 0,
    packSize: null,
    sizes: [...BREAD_SIZES],
  },
  {
    id: 'd-boss-special-bread',
    slug: 'd-boss-special-bread',
    name: 'D-Boss Special Bread',
    brand: 'D-Boss',
    category: 'Bread',
    description: 'A special loaf for family tables and gatherings.',
    price: 0,
    packSize: null,
    sizes: [...BREAD_SIZES],
  },
  {
    id: 'd-boss-family-bread',
    slug: 'd-boss-family-bread',
    name: 'D-Boss Family Bread',
    brand: 'D-Boss',
    category: 'Bread',
    description: 'The family-size loaf made for sharing.',
    image: 'products/d-boss/d-boss-family-bread-portrait',
    price: 0,
    packSize: null,
    sizes: [...BREAD_SIZES],
    featured: true,
  },
  {
    id: 'd-boss-extra-soft-bread',
    slug: 'd-boss-extra-soft-bread',
    name: 'D-Boss Extra Soft Bread',
    brand: 'D-Boss',
    category: 'Bread',
    description: 'Extra soft slices, made for sandwiches and toast.',
    price: 0,
    packSize: null,
    sizes: [...BREAD_SIZES],
  },
  {
    id: 'gezeora-whole-wheat-bread',
    slug: 'gezeora-whole-wheat-bread',
    name: 'Gezeora Whole Wheat Bread',
    brand: 'Gezeora',
    category: 'Bread',
    description: 'Wholesome whole wheat bread baked with 100% pure wheat.',
    image: 'products/whole-wheat/gezeora-whole-wheat-bread-portrait',
    badges: ['100% Pure Wheat'],
    price: 0,
    packSize: null,
    sizes: [...BREAD_SIZES],
    featured: true,
  },
  {
    id: '12-hours-bread',
    slug: '12-hours-bread',
    name: '12 Hours Bread',
    brand: '12 Hours',
    category: 'Bread',
    description: 'Everyday bread from the 12 Hours range, baked in Warri.',
    image: 'products/12-hours-rich-tea/twelve-hours-rich-tea-loaf-portrait',
    price: 0,
    packSize: null,
    sizes: [...BREAD_SIZES],
    featured: true,
  },
]

export const featuredProducts = products.filter((product) => product.featured)

export const categories: Category[] = ['Bread']

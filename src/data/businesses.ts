export type BusinessStatus = 'live' | 'coming-soon'
export type BusinessCategory = 'Bakery' | 'Rice Wholesale' | 'Fishery' | 'Haulage'
export type BusinessPillar = 'baking' | 'trading' | 'agriculture' | 'services'
export type BusinessCity = 'Warri' | 'Port Harcourt'
export type BusinessIcon = 'bread' | 'rice' | 'fish' | 'truck'

export interface BusinessImages {
  folder: string
  keys: string[]
  alt: string
}

export interface Business {
  id: string
  name: string
  shortName: string
  slug: string
  city: BusinessCity | null
  tagline: string
  description: string
  category: BusinessCategory
  pillar: BusinessPillar
  accent: { primary: string; secondary: string; soft: string }
  icon: BusinessIcon
  address: string | null
  addressLines: string[] | null
  phoneDisplay: string | null
  phoneHref: string | null
  whatsappNumber: string | null
  hours: string | null
  hoursShort: string | null
  services: string[]
  images: BusinessImages
  hasOnlineStore: boolean
  status: BusinessStatus
  rating: { value: number; reviewCount: number } | null
}

const groupPhoneDisplay = '+234 813 809 1240'
const groupPhoneHref = 'tel:+2348138091240'
const groupWhatsapp = '2348138091240'
const bakeryPhoneDisplay = '+234 806 222 2996'
const bakeryWhatsapp = '2348062222996'
const bakeryPhoneHref = `tel:+${bakeryWhatsapp}`
const groupAddressLines = [
  '23 Gbiaye Street',
  '(Gbaiye Road, off Marine Gate)',
  'Warri 332104, Delta State, Nigeria',
]
const groupHours = 'Monday – Sunday, 8:00 AM – 6:00 PM'
const groupHoursShort = 'Mon–Sun, 8AM–6PM'

export const businesses: Business[] = [
  {
    id: 'big-dad-bakery-warri',
    name: 'Big Dad Bakery Warri',
    shortName: 'Big Dad Bakery',
    slug: 'big-dad-bakery-warri',
    city: 'Warri',
    tagline: 'Fresh bread, baked in Warri every day.',
    description:
      'Our Warri bakery produces Big Dad, D-Boss, Gezeora Whole Wheat and 12 Hours Rich Tea products, with online ordering and delivery slots.',
    category: 'Bakery',
    pillar: 'baking',
    accent: { primary: '#E5260F', secondary: '#FF9500', soft: '#FFF3ED' },
    icon: 'bread',
    address: groupAddressLines.join(' '),
    addressLines: groupAddressLines,
    phoneDisplay: bakeryPhoneDisplay,
    phoneHref: bakeryPhoneHref,
    whatsappNumber: bakeryWhatsapp,
    hours: groupHours,
    hoursShort: groupHoursShort,
    services: [
      'Bread and baked products',
      'Online ordering',
      'Same-day and next-day delivery slots',
      'Wholesale and bulk orders',
    ],
    images: {
      folder: 'big-dad-bakery-warri',
      keys: [
        'hero/colorful-bakery-crates-display',
        'products/collection/big-dad-bread-package-collection',
        'production/bakery-mixers-with-flour',
      ],
      alt: 'Big Dad bakery products and production in Warri',
    },
    hasOnlineStore: true,
    status: 'live',
    rating: { value: 4.1, reviewCount: 13 },
  },
  {
    id: 'big-dad-bakery-port-harcourt',
    name: 'Big Dad Bakery Port Harcourt',
    shortName: 'Big Dad Bakery PH',
    slug: 'big-dad-bakery-port-harcourt',
    city: 'Port Harcourt',
    tagline: 'Bringing the Big Dad range to Port Harcourt.',
    description: 'A future Big Dad Bakery location serving Port Harcourt.',
    category: 'Bakery',
    pillar: 'baking',
    accent: { primary: '#E5260F', secondary: '#FF9500', soft: '#FFF3ED' },
    icon: 'bread',
    address: null,
    addressLines: null,
    phoneDisplay: null,
    phoneHref: null,
    whatsappNumber: null,
    hours: null,
    hoursShort: null,
    services: [],
    images: { folder: 'big-dad-bakery-port-harcourt', keys: [], alt: '' },
    hasOnlineStore: true,
    status: 'coming-soon',
    rating: null,
  },
  {
    id: 'rice-wholesale-warri',
    name: 'Gezeora Commercial Enterprise Rice Wholesale Warri',
    shortName: 'Rice Wholesale Warri',
    slug: 'rice-wholesale-warri',
    city: 'Warri',
    tagline: 'Rice wholesale, handled with care.',
    description:
      'Rice wholesale in Warri with a quote-and-enquiry service for customers who need volume, clear communication and reliable collection or delivery.',
    category: 'Rice Wholesale',
    pillar: 'trading',
    accent: { primary: '#B96A00', secondary: '#FF9500', soft: '#FFF6E6' },
    icon: 'rice',
    address: null,
    addressLines: null,
    phoneDisplay: groupPhoneDisplay,
    phoneHref: groupPhoneHref,
    whatsappNumber: groupWhatsapp,
    hours: null,
    hoursShort: null,
    services: [
      'Rice wholesale',
      'Quote and order enquiries',
      'Collection or delivery by arrangement',
    ],
    images: { folder: 'rice-wholesale-warri', keys: [], alt: '' },
    hasOnlineStore: false,
    status: 'live',
    rating: null,
  },
  {
    id: 'rice-wholesale-port-harcourt',
    name: 'Gezeora Commercial Enterprise Rice Wholesale Port Harcourt',
    shortName: 'Rice Wholesale PH',
    slug: 'rice-wholesale-port-harcourt',
    city: 'Port Harcourt',
    tagline: 'Rice wholesale for Port Harcourt, coming soon.',
    description: 'A future Gezeora rice wholesale location serving Port Harcourt.',
    category: 'Rice Wholesale',
    pillar: 'trading',
    accent: { primary: '#B96A00', secondary: '#FF9500', soft: '#FFF6E6' },
    icon: 'rice',
    address: null,
    addressLines: null,
    phoneDisplay: null,
    phoneHref: null,
    whatsappNumber: null,
    hours: null,
    hoursShort: null,
    services: [],
    images: { folder: 'rice-wholesale-port-harcourt', keys: [], alt: '' },
    hasOnlineStore: false,
    status: 'coming-soon',
    rating: null,
  },
  {
    id: 'fishery',
    name: 'Gezeora Commercial Enterprise Fishery',
    shortName: 'Gezeora Fishery',
    slug: 'fishery',
    city: null,
    tagline: 'A future part of the Gezeora family.',
    description: 'A planned Gezeora fishery business. Details will be published when available.',
    category: 'Fishery',
    pillar: 'agriculture',
    accent: { primary: '#0A3FBF', secondary: '#22C7F2', soft: '#E9F9FF' },
    icon: 'fish',
    address: null,
    addressLines: null,
    phoneDisplay: null,
    phoneHref: null,
    whatsappNumber: null,
    hours: null,
    hoursShort: null,
    services: [],
    images: { folder: 'fishery', keys: [], alt: '' },
    hasOnlineStore: false,
    status: 'coming-soon',
    rating: null,
  },
  {
    id: 'haulage',
    name: 'Gezeora Commercial Enterprise Haulage',
    shortName: 'Gezeora Haulage',
    slug: 'haulage',
    city: null,
    tagline: 'A future part of the Gezeora family.',
    description: 'A planned Gezeora haulage and logistics business. Details will be published when available.',
    category: 'Haulage',
    pillar: 'services',
    accent: { primary: '#0B1530', secondary: '#FF9500', soft: '#EEF1F7' },
    icon: 'truck',
    address: null,
    addressLines: null,
    phoneDisplay: null,
    phoneHref: null,
    whatsappNumber: null,
    hours: null,
    hoursShort: null,
    services: [],
    images: { folder: 'haulage', keys: [], alt: '' },
    hasOnlineStore: false,
    status: 'coming-soon',
    rating: null,
  },
]

export const liveBusinesses = businesses.filter((business) => business.status === 'live')
export const comingSoonBusinesses = businesses.filter(
  (business) => business.status === 'coming-soon',
)
export const businessCategories: BusinessCategory[] = [
  'Bakery',
  'Rice Wholesale',
  'Fishery',
  'Haulage',
]
export const businessCities: BusinessCity[] = ['Warri', 'Port Harcourt']

export function getBusiness(slug: string | undefined): Business | undefined {
  return businesses.find((business) => business.slug === slug)
}

export function businessHref(business: Business): string {
  return `/businesses/${business.slug}`
}

export function businessFromPath(pathname: string): Business | undefined {
  const match = /^\/businesses\/([^/]+)/.exec(pathname)
  return match ? getBusiness(match[1]) : undefined
}

export function whatsappHref(business: Business, message?: string): string | null {
  if (!business.whatsappNumber) return null
  const base = `https://wa.me/${business.whatsappNumber}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

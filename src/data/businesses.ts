import { getSite, siteUrl } from '@/lib/site'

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

export interface BusinessContact {
  address: string | null
  phone: string | null
  whatsapp: string | null
  hours: string | null
  email: string | null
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
  contact: BusinessContact
  services: string[]
  images: BusinessImages
  hasOnlineStore: boolean
  status: BusinessStatus
  rating: { value: number; reviewCount: number } | null
}

const bakeryAddress =
  '23 Gbiaye Street (Gbiaye Road, off Marine Gate), Warri 332104, Delta State, Nigeria'
const bakeryNumber = '2348062222996'
const bakeryHours = 'Monday to Sunday, 8:00 AM to 6:00 PM'
const riceDepotWarriAddress =
  'Warri/Sapele Road by 2nd Marine Gate Opp Ogbe Primary School Warri Delta State Nigeria'
const riceDepotWarriNumber = '2347043010485'

const emptyContact: BusinessContact = {
  address: null,
  phone: null,
  whatsapp: null,
  hours: null,
  email: null,
}

export const businesses: Business[] = [
  {
    id: 'big-dad-bakery-warri',
    name: 'Gezeora Commercial Enterprise Bakery Warri',
    shortName: 'Bakery Warri',
    slug: 'big-dad-bakery-warri',
    city: 'Warri',
    tagline: 'Fresh bread, baked in Warri every day.',
    description:
      'Our Warri bakery produces Big Dad, Big Dad Milk Bread, D-Boss, 12 Hours Rich Tea Bread, Whole Wheat and the Rich Dad range, with online ordering and delivery slots.',
    category: 'Bakery',
    pillar: 'baking',
    accent: { primary: '#E5260F', secondary: '#FF9500', soft: '#FFF3ED' },
    icon: 'bread',
    contact: {
      address: bakeryAddress,
      phone: bakeryNumber,
      whatsapp: bakeryNumber,
      hours: bakeryHours,
      email: 'warribakery@gezeora.com',
    },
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
    name: 'Gezeora Commercial Enterprise Bakery Port Harcourt',
    shortName: 'Bakery PH',
    slug: 'big-dad-bakery-port-harcourt',
    city: 'Port Harcourt',
    tagline: 'Bringing the Big Dad range to Port Harcourt.',
    description: 'A future Gezeora Commercial Enterprise Bakery location serving Port Harcourt.',
    category: 'Bakery',
    pillar: 'baking',
    accent: { primary: '#E5260F', secondary: '#FF9500', soft: '#FFF3ED' },
    icon: 'bread',
    contact: { ...emptyContact },
    services: [],
    images: { folder: 'big-dad-bakery-port-harcourt', keys: [], alt: '' },
    hasOnlineStore: true,
    status: 'coming-soon',
    rating: null,
  },
  {
    id: 'rice-wholesale-warri',
    name: 'Gezeora Commercial Enterprise Rice Sales Depot Warri',
    shortName: 'Rice Depot Warri',
    slug: 'rice-wholesale-warri',
    city: 'Warri',
    tagline: 'Rice sales, handled with care.',
    description:
      'Rice sales in Warri with a quote-and-enquiry service for customers who need volume, clear communication and reliable collection or delivery.',
    category: 'Rice Wholesale',
    pillar: 'trading',
    accent: { primary: '#B96A00', secondary: '#FF9500', soft: '#FFF6E6' },
    icon: 'rice',
    contact: {
      address: riceDepotWarriAddress,
      phone: riceDepotWarriNumber,
      whatsapp: riceDepotWarriNumber,
      hours: null,
      email: 'ricedepotwarri@gezeora.com',
    },
    services: [
      'Rice sales',
      'Quote and order enquiries',
      'Collection or delivery by arrangement',
    ],
    images: {
      folder: 'rice-wholesale-warri',
      keys: ['rice-depot-warri/warehouse/warehouse-towering-aisle'],
      alt: 'Rice bags stacked inside the Gezeora rice depot warehouse in Warri',
    },
    hasOnlineStore: false,
    status: 'live',
    rating: null,
  },
  {
    id: 'rice-wholesale-port-harcourt',
    name: 'Gezeora Commercial Enterprise Rice Sales Depot Port Harcourt',
    shortName: 'Rice Depot PH',
    slug: 'rice-wholesale-port-harcourt',
    city: 'Port Harcourt',
    tagline: 'Rice sales for Port Harcourt, coming soon.',
    description: 'A future Gezeora rice sales depot serving Port Harcourt.',
    category: 'Rice Wholesale',
    pillar: 'trading',
    accent: { primary: '#B96A00', secondary: '#FF9500', soft: '#FFF6E6' },
    icon: 'rice',
    contact: { ...emptyContact },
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
    contact: { ...emptyContact },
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
    contact: { ...emptyContact },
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
  // Live businesses are served from their own subdomain root. On the group
  // site we keep the legacy in-app path; the group router hard-redirects it
  // to the subdomain (and the server middleware 301s direct hits), so plain
  // React Router <Link>s in group nav/cards keep working.
  if (business.slug === 'big-dad-bakery-warri') {
    const site = getSite()
    if (site === 'bakery') return '/'
    if (site === 'group') return `/businesses/${business.slug}`
    return siteUrl('bakery', '/')
  }
  if (business.slug === 'rice-wholesale-warri') {
    const site = getSite()
    if (site === 'rice') return '/'
    if (site === 'group') return `/businesses/${business.slug}`
    return siteUrl('rice', '/')
  }
  return `/businesses/${business.slug}`
}

export function businessFromPath(pathname: string): Business | undefined {
  const match = /^\/businesses\/([^/]+)/.exec(pathname)
  return match ? getBusiness(match[1]) : undefined
}

function digits(value: string | null): string | null {
  if (!value) return null
  const cleaned = value.replace(/\D/g, '')
  if (!cleaned) return null
  if (cleaned.startsWith('234')) return cleaned
  if (cleaned.startsWith('0')) return `234${cleaned.slice(1)}`
  return cleaned
}

export function formatPhone(value: string | null): string | null {
  const number = digits(value)
  if (!number) return null
  if (number.startsWith('234') && number.length === 13) {
    return `+${number.slice(0, 3)} ${number.slice(3, 6)} ${number.slice(6, 9)} ${number.slice(9)}`
  }
  return `+${number}`
}

export function telHref(business: Business): string | null {
  const number = digits(business.contact.phone)
  return number ? `tel:+${number}` : null
}

export function waHref(business: Business, message?: string): string | null {
  const number = digits(business.contact.whatsapp)
  if (!number) return null
  const base = `https://wa.me/${number}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export function addressLines(business: Business): string[] {
  if (!business.contact.address) return []
  return business.contact.address
    .split(',')
    .map((line) => line.trim())
    .filter(Boolean)
}

export function mapDirectionsHref(business: Business): string | null {
  if (!business.contact.address) return null
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    business.contact.address,
  )}`
}

export function mapEmbedSrc(business: Business): string | null {
  if (!business.contact.address) return null
  return `https://www.google.com/maps?q=${encodeURIComponent(
    business.contact.address,
  )}&output=embed`
}

export function mapSatelliteEmbedSrc(business: Business): string | null {
  if (!business.contact.address) return null
  return `https://www.google.com/maps?q=${encodeURIComponent(
    business.contact.address,
  )}&t=k&z=17&output=embed`
}

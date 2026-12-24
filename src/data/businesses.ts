import { getSite, siteUrl } from '@/lib/site'

export type BusinessCategory = 'Bakery' | 'Rice Wholesale'
export type BusinessPillar = 'baking' | 'trading'
export type BusinessCity = 'Warri'
export type BusinessIcon = 'bread' | 'rice'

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

/**
 * One physical branch of a business. Adding a branch is a data entry only:
 * append it to the business's `branches` list and the contact pages render it.
 */
export interface BusinessBranch extends BusinessContact {
  label: string
  city: string
  region: string | null
  postalCode: string | null
}

export interface Business {
  id: string
  name: string
  shortName: string
  /** Short label used only by the group About page "What we do" cards. */
  cardLabel: string
  slug: string
  city: BusinessCity | null
  tagline: string
  description: string
  category: BusinessCategory
  pillar: BusinessPillar
  accent: { primary: string; secondary: string; soft: string }
  icon: BusinessIcon
  /** Primary branch contact, kept for order/WhatsApp helpers. Mirrors branches[0]. */
  contact: BusinessContact
  branches: BusinessBranch[]
  services: string[]
  images: BusinessImages
  hasOnlineStore: boolean
  rating: { value: number; reviewCount: number } | null
}

const bakeryAddress =
  '23 Gbiaye Street (Gbiaye Road, off Marine Gate), Warri 332104, Delta State, Nigeria'
const bakeryNumber = '2348062222996'
const bakeryHours = 'Monday to Sunday, 8:00 AM to 6:00 PM'
const riceDepotWarriAddress =
  'Warri/Sapele Road by 2nd Marine Gate Opp Ogbe Primary School Warri Delta State Nigeria'
const riceDepotWarriNumber = '2347043010485'

const bakeryWarriBranch: BusinessBranch = {
  label: 'Warri Bakery',
  city: 'Warri',
  region: 'Delta State',
  postalCode: '332104',
  address: bakeryAddress,
  phone: bakeryNumber,
  whatsapp: bakeryNumber,
  hours: bakeryHours,
  email: 'warribakery@gezeora.com',
}

const portHarcourtAddress =
  'Wogwu Road, Opposite Wazobia FM, off East West Road, Ozuoba, Port Harcourt, Rivers State'
const portHarcourtNumber = '09022220225'

const bakeryPortHarcourtBranch: BusinessBranch = {
  label: 'Port Harcourt Bakery',
  city: 'Port Harcourt',
  region: 'Rivers State',
  postalCode: null,
  address: portHarcourtAddress,
  phone: portHarcourtNumber,
  whatsapp: portHarcourtNumber,
  hours: null,
  email: 'phbakery@gezeora.com',
}

const ricePortHarcourtBranch: BusinessBranch = {
  label: 'Port Harcourt Rice Depot',
  city: 'Port Harcourt',
  region: 'Rivers State',
  postalCode: null,
  address: portHarcourtAddress,
  phone: portHarcourtNumber,
  whatsapp: portHarcourtNumber,
  hours: null,
  email: 'ricedepotph@gezeora.com',
}

const riceDepotWarriBranch: BusinessBranch = {
  label: 'Warri Rice Depot',
  city: 'Warri',
  region: 'Delta State',
  postalCode: null,
  address: riceDepotWarriAddress,
  phone: riceDepotWarriNumber,
  whatsapp: riceDepotWarriNumber,
  hours: null,
  email: 'ricedepotwarri@gezeora.com',
}

function primaryContact(branch: BusinessBranch): BusinessContact {
  return {
    address: branch.address,
    phone: branch.phone,
    whatsapp: branch.whatsapp,
    hours: branch.hours,
    email: branch.email,
  }
}

export const businesses: Business[] = [
  {
    id: 'big-dad-bakery-warri',
    name: 'Gezeora Commercial Enterprise Bakery Warri',
    shortName: 'Bakery Warri',
    cardLabel: 'Bakery',
    slug: 'big-dad-bakery-warri',
    city: 'Warri',
    tagline: 'Fresh bread, baked in Warri every day.',
    description:
      'Our Warri bakery produces Big Dad, Big Dad Milk Bread, D-Boss, 12 Hours Rich Tea Bread, Whole Wheat and the Rich Dad range, with online ordering and delivery slots.',
    category: 'Bakery',
    pillar: 'baking',
    accent: { primary: '#E5260F', secondary: '#FF9500', soft: '#FFF3ED' },
    icon: 'bread',
    contact: primaryContact(bakeryWarriBranch),
    branches: [bakeryWarriBranch, bakeryPortHarcourtBranch],
    services: [
      'Bread and baked products',
      'Online ordering',
      'Same-day and next-day delivery slots',
      'Wholesale and bulk orders',
    ],
    images: {
      folder: 'big-dad-bakery-warri',
      keys: [
        'hero/stacked-designer-bread-packs',
        'products/collection/big-dad-bread-package-collection',
        'production/bakery-mixers-with-flour',
      ],
      alt: 'D-Boss Family Bread, Big Dad, Big Dad Milk Bread and 12 Hours bread packs stacked in two rows',
    },
    hasOnlineStore: true,
    rating: { value: 4.1, reviewCount: 13 },
  },
  {
    id: 'rice-wholesale-warri',
    name: 'Gezeora Commercial Enterprise Rice Sales Depot Warri',
    shortName: 'Rice Depot Warri',
    cardLabel: 'Rice Depot',
    slug: 'rice-wholesale-warri',
    city: 'Warri',
    tagline: 'Rice sales, handled with care.',
    description:
      'Rice sales in Warri with a quote-and-enquiry service for customers who need volume, clear communication and reliable collection or delivery.',
    category: 'Rice Wholesale',
    pillar: 'trading',
    accent: { primary: '#B96A00', secondary: '#FF9500', soft: '#FFF6E6' },
    icon: 'rice',
    contact: primaryContact(riceDepotWarriBranch),
    branches: [riceDepotWarriBranch, ricePortHarcourtBranch],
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
    rating: null,
  },
]

export const businessCategories: BusinessCategory[] = ['Bakery', 'Rice Wholesale']
export const businessCities: BusinessCity[] = ['Warri']

export function getBusiness(slug: string | undefined): Business | undefined {
  return businesses.find((business) => business.slug === slug)
}

/** Region-less display name for the business subdomains (group pages keep `name`). */
export function businessDisplayName(business: Business): string {
  return business.name.replace(/ Warri$/, '')
}

/** Region-less short name for subdomain navigation, breadcrumbs and WhatsApp labels. */
export function businessShortDisplayName(business: Business): string {
  return business.shortName.replace(/ Warri$/, '')
}

export function businessDisplayTagline(business: Business): string {
  return business.slug === 'big-dad-bakery-warri'
    ? 'Fresh bread, baked every day.'
    : business.tagline
}

export function businessDisplayDescription(business: Business): string {
  if (business.slug === 'big-dad-bakery-warri') {
    return business.description.replace('Our Warri bakery produces', 'Our bakery produces')
  }
  if (business.slug === 'rice-wholesale-warri') {
    return business.description.replace(
      'Rice sales in Warri with',
      'Rice sales across Nigeria with',
    )
  }
  return business.description
}

/** URL slug for a branch's region, derived from its city (e.g. /contact/warri). */
export function branchRegionSlug(branch: BusinessBranch): string {
  return branch.city
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * Live contact regions for a business: one entry per branch in its
 * `branches` list. Adding a branch entry automatically adds its
 * region card, region page, sitemap entry and structured-data address.
 */
export function regionsForBusiness(
  business: Business,
): { branch: BusinessBranch; slug: string }[] {
  return business.branches.map((branch) => ({ branch, slug: branchRegionSlug(branch) }))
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

export function telHrefFor(phone: string | null): string | null {
  const number = digits(phone)
  return number ? `tel:+${number}` : null
}

export function telHref(business: Business): string | null {
  return telHrefFor(business.contact.phone)
}

export function waHrefFor(whatsapp: string | null, message?: string): string | null {
  const number = digits(whatsapp)
  if (!number) return null
  const base = `https://wa.me/${number}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export function waHref(business: Business, message?: string): string | null {
  return waHrefFor(business.contact.whatsapp, message)
}

export function addressLinesFor(address: string | null): string[] {
  if (!address) return []
  return address
    .split(',')
    .map((line) => line.trim())
    .filter(Boolean)
}

export function addressLines(business: Business): string[] {
  return addressLinesFor(business.contact.address)
}

export function mapDirectionsHrefFor(address: string | null): string | null {
  if (!address) return null
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`
}

export function mapDirectionsHref(business: Business): string | null {
  return mapDirectionsHrefFor(business.contact.address)
}

export function mapEmbedSrcFor(address: string | null): string | null {
  if (!address) return null
  return `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`
}

export function mapEmbedSrc(business: Business): string | null {
  return mapEmbedSrcFor(business.contact.address)
}

export function mapSatelliteEmbedSrcFor(address: string | null): string | null {
  if (!address) return null
  return `https://www.google.com/maps?q=${encodeURIComponent(address)}&t=k&z=17&output=embed`
}

export function mapSatelliteEmbedSrc(business: Business): string | null {
  return mapSatelliteEmbedSrcFor(business.contact.address)
}

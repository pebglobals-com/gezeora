import { bakery } from '@/data/bakery'

export const site = {
  name: 'Gezeora Commercial Enterprises Nigeria',
  shortName: 'Gezeora',
  description:
    'Bakery and food producer in Warri, Delta State, Nigeria. Fresh bread and baked products.',
  mission:
    'Using innovative resources in producing healthy food products and offering exceptional services to our customers.',
  vision: 'To be a leading producer of quality food products in Nigeria.',
  culture: 'Respect and Quality.',
  rating: bakery.rating?.value ?? 4.1,
  reviewCount: bakery.rating?.reviewCount ?? 13,
} as const

export const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'About', to: '/#about' },
  { label: 'Values', to: '/#values' },
  { label: 'Gallery', to: '/#gallery' },
  { label: 'Contact', to: '/#contact' },
]

export type TrustIcon = 'shield' | 'leaf' | 'sparkles' | 'calendar' | 'pin'

export const trustPoints: { label: string; icon: TrustIcon }[] = [
  { label: 'Bromate Free', icon: 'shield' },
  { label: 'Saccharine Free', icon: 'leaf' },
  { label: 'Hygienic Production', icon: 'sparkles' },
  { label: 'Open 7 Days', icon: 'calendar' },
  { label: 'Based in Warri', icon: 'pin' },
]

export const coreValues: { title: string; line: string }[] = [
  {
    title: 'Integrity',
    line: 'We do what is right, even when no one is watching.',
  },
  {
    title: 'Innovative',
    line: 'We keep improving how we bake, pack and serve.',
  },
  {
    title: 'Cleanliness',
    line: 'A spotless bakery is where good food begins.',
  },
  {
    title: 'Ownership',
    line: 'We treat every loaf and every customer as our own.',
  },
  {
    title: 'Team Work',
    line: 'We go further together than any of us can alone.',
  },
]

export const pillars: { title: string; body: string }[] = [
  { title: 'Mission', body: site.mission },
  { title: 'Vision', body: site.vision },
  {
    title: 'Culture',
    body: 'Respect and Quality — the two standards that shape how we work and what we bake.',
  },
]

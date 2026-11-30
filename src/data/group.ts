export type ValueIconName = 'shield' | 'lightbulb' | 'sparkles' | 'heart' | 'users'

export const group = {
  name: 'Gezeora Commercial Enterprises Nigeria',
  legalName: 'Gezeora Commercial Enterprises Nigeria',
  shortName: 'Gezeora',
  natureOfBusiness: 'Baking and confectioneries, trading, agricultural products and services.',
  shortDescription:
    'A registered Nigerian business engaged in baking and confectioneries, trading, and agricultural products and services.',
  description:
    'Gezeora Commercial Enterprises Nigeria is a registered Nigerian business engaged in baking and confectioneries, trading, and agricultural products and services. Guided by our mission of using innovative resources in producing healthy food products and offering exceptional services to our customers, and by our culture of Respect and Quality, we operate a group of businesses across Warri and Port Harcourt.',
  metaDescription:
    'Gezeora Commercial Enterprises Nigeria: baking and confectioneries, trading, and agricultural products and services in Warri and Port Harcourt.',
  footerLine:
    'Registered business name. Baking and confectioneries, trading, agricultural products and services.',
  mission:
    'Using innovative resources in producing healthy food products and offering exceptional services to our customers.',
  vision: 'To be a leading producer of quality food products in Nigeria.',
  culture: 'Respect and Quality.',
  contact: {
    addressLines: [
      '23 Gbiaye Street',
      '(Gbaiye Road, off Marine Gate)',
      'Warri 332104, Delta State, Nigeria',
    ],
    addressOneLine:
      '23 Gbiaye Street (Gbaiye Road, off Marine Gate), Warri 332104, Delta State, Nigeria',
    phoneDisplay: '+234 813 809 1240',
    phoneHref: 'tel:+2348138091240',
    whatsappNumber: '2348138091240',
    hours: 'Monday – Sunday, 8:00 AM – 6:00 PM',
    hoursShort: 'Mon–Sun, 8AM–6PM',
  },
} as const

export const values: {
  title: string
  icon: ValueIconName
  meaning: string
  forCustomers: string
}[] = [
  {
    title: 'Integrity',
    icon: 'shield',
    meaning: 'Doing the right thing in how we produce, package and serve.',
    forCustomers: 'You can expect honest information about our products and services.',
  },
  {
    title: 'Innovative',
    icon: 'lightbulb',
    meaning: 'Using innovative resources in the way we produce food products.',
    forCustomers: 'We keep looking for better ways to deliver healthy food products.',
  },
  {
    title: 'Cleanliness',
    icon: 'sparkles',
    meaning: 'Keeping our production and handling standards clean.',
    forCustomers: 'Quality is part of our culture at every step.',
  },
  {
    title: 'Ownership',
    icon: 'heart',
    meaning: 'Taking responsibility for the work we do and the service we give.',
    forCustomers: 'We treat every enquiry and order as our responsibility.',
  },
  {
    title: 'Team Work',
    icon: 'users',
    meaning: 'Working together across our businesses and cities.',
    forCustomers: 'Respect shapes how our teams work with every customer.',
  },
]

export const pillars = [
  { title: 'Mission', body: group.mission, icon: 'target' as const },
  { title: 'Vision', body: group.vision, icon: 'eye' as const },
  {
    title: 'Culture',
    body: `${group.culture} These two standards shape how we work across the group.`,
    icon: 'handshake' as const,
  },
]

export const whyGezeora = [
  {
    title: 'Quality as a standard',
    body: 'Quality is part of our culture, not a one-time promise.',
    icon: 'badge' as const,
  },
  {
    title: 'Healthy food products',
    body: 'Producing healthy food products is at the centre of our mission.',
    icon: 'leaf' as const,
  },
  {
    title: 'Exceptional service',
    body: 'We aim to offer exceptional services to every customer.',
    icon: 'heart' as const,
  },
  {
    title: 'Respect in every dealing',
    body: 'Respect guides how we speak, serve and follow through.',
    icon: 'users' as const,
  },
]

export function waLink(message?: string, number = group.contact.whatsappNumber): string {
  const base = `https://wa.me/${number}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export const mapsEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(
  group.contact.addressOneLine,
)}&output=embed`

export const mapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  group.contact.addressOneLine,
)}`

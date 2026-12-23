export const group = {
  name: 'Gezeora Commercial Enterprises Nigeria',
  legalName: 'Gezeora Commercial Enterprises Nigeria',
  shortName: 'Gezeora',
  natureOfBusiness: 'Baking and confectioneries, trading, agricultural products and services.',
  shortDescription:
    'A registered Nigerian business engaged in baking and confectioneries, trading, and agricultural products and services.',
  description:
    'Gezeora Commercial Enterprises Nigeria is a registered Nigerian business engaged in baking and confectioneries, trading, and agricultural products and services. Guided by our mission of using innovative resources in producing healthy food products and offering exceptional services to our customers, and by our culture of Respect and Quality, we operate a group of businesses serving customers nationwide.',
  metaDescription:
    'Gezeora Commercial Enterprises Nigeria: Gezeora Commercial Enterprise Bakery Warri and Gezeora Commercial Enterprise Rice Sales Depot Warri.',
  footerLine:
    'Registered business name. Baking and confectioneries, trading, agricultural products and services.',
  email: 'info@gezeora.com',
  mission:
    'Using innovative resources in producing healthy food products and offering exceptional services to our customers.',
  vision: 'To be a leading producer of quality food products in Nigeria.',
  culture: 'Respect and Quality.',
} as const

export const values: {
  title: string
  meaning: string
  forCustomers: string
}[] = [
  {
    title: 'Integrity',
    meaning: 'Doing the right thing in how we produce, package and serve.',
    forCustomers: 'You can expect honest information about our products and services.',
  },
  {
    title: 'Innovative',
    meaning: 'Using innovative resources in the way we produce food products.',
    forCustomers: 'We keep looking for better ways to deliver healthy food products.',
  },
  {
    title: 'Cleanliness',
    meaning: 'Keeping our production and handling standards clean.',
    forCustomers: 'Quality is part of our culture at every step.',
  },
  {
    title: 'Ownership',
    meaning: 'Taking responsibility for the work we do and the service we give.',
    forCustomers: 'We treat every enquiry and order as our responsibility.',
  },
  {
    title: 'Team Work',
    meaning: 'Working together across our businesses and cities.',
    forCustomers: 'Respect shapes how our teams work with every customer.',
  },
]

export const pillars = [
  { title: 'Mission', body: group.mission },
  { title: 'Vision', body: group.vision },
  {
    title: 'Culture',
    body: `${group.culture} These two standards shape how we work across the group.`,
  },
]

export const whyGezeora = [
  {
    title: 'Quality as a standard',
    body: 'Quality is part of our culture, not a one-time promise.',
  },
  {
    title: 'Healthy food products',
    body: 'Producing healthy food products is at the centre of our mission.',
  },
  {
    title: 'Exceptional service',
    body: 'We aim to offer exceptional services to every customer.',
  },
  {
    title: 'Respect in every dealing',
    body: 'Respect guides how we speak, serve and follow through.',
  },
]

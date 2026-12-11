import { addressLines, businesses, formatPhone, type Business } from '@/data/businesses'
import { group } from '@/data/group'

function address(business: Business) {
  if (!business.contact.address) return undefined
  return {
    '@type': 'PostalAddress',
    streetAddress: addressLines(business).join(' '),
    addressLocality: business.city ?? 'Warri',
    addressRegion: 'Delta State',
    postalCode: '332104',
    addressCountry: 'NG',
  }
}

function baseBusiness(business: Business) {
  const phone = formatPhone(business.contact.phone)
  return {
    '@type': business.category === 'Bakery' ? 'Bakery' : 'LocalBusiness',
    name: business.name,
    description: business.description,
    url: `/businesses/${business.slug}`,
    ...(phone ? { telephone: phone.replace(/\s/g, '') } : {}),
    ...(business.contact.email ? { email: business.contact.email } : {}),
    ...(address(business) ? { address: address(business) } : {}),
    ...(business.contact.hours
      ? {
          openingHoursSpecification: {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: [
              'Monday',
              'Tuesday',
              'Wednesday',
              'Thursday',
              'Friday',
              'Saturday',
              'Sunday',
            ],
            opens: '08:00',
            closes: '18:00',
          },
        }
      : {}),
    ...(business.rating
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: business.rating.value,
            reviewCount: business.rating.reviewCount,
          },
        }
      : {}),
  }
}

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: group.name,
    legalName: group.legalName,
    description: group.natureOfBusiness,
    email: group.email,
    url: '/',
    logo: '/images/logo/gezeora-logo-primary.png',
    areaServed: {
      '@type': 'Country',
      name: 'Nigeria',
    },
    subOrganization: businesses.map((business) => ({
      '@type': 'Organization',
      name: business.name,
      url: `/businesses/${business.slug}`,
    })),
  }
}

export function businessJsonLd(business: Business) {
  return {
    '@context': 'https://schema.org',
    ...baseBusiness(business),
  }
}

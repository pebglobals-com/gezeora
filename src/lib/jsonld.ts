import { businesses, type Business } from '@/data/businesses'
import { group } from '@/data/group'

function address(business: Business) {
  if (!business.addressLines) return undefined
  return {
    '@type': 'PostalAddress',
    streetAddress: business.addressLines.join(' '),
    addressLocality: business.city ?? 'Warri',
    addressRegion: 'Delta State',
    postalCode: '332104',
    addressCountry: 'NG',
  }
}

function baseBusiness(business: Business) {
  return {
    '@type': business.category === 'Bakery' ? 'Bakery' : 'LocalBusiness',
    name: business.name,
    description: business.description,
    url: `/businesses/${business.slug}`,
    ...(business.phoneDisplay ? { telephone: business.phoneDisplay.replace(/\s/g, '') } : {}),
    ...(address(business) ? { address: address(business) } : {}),
    ...(business.hours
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
    url: '/',
    logo: '/images/logo/gezeora-logo-primary.png',
    telephone: group.contact.phoneDisplay.replace(/\s/g, ''),
    address: {
      '@type': 'PostalAddress',
      streetAddress: group.contact.addressLines.join(' '),
      addressLocality: 'Warri',
      addressRegion: 'Delta State',
      postalCode: '332104',
      addressCountry: 'NG',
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

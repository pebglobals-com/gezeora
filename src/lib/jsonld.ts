import {
  addressLinesFor,
  businessDisplayDescription,
  businessDisplayName,
  businesses,
  formatPhone,
  type Business,
  type BusinessBranch,
} from '@/data/businesses'
import { group } from '@/data/group'
import { SITE_ORIGINS, type SiteId } from '@/lib/site'

export function businessSite(business: Business): SiteId {
  return business.slug === 'big-dad-bakery-warri' ? 'bakery' : 'rice'
}

export function businessHomeUrl(business: Business): string {
  return `${SITE_ORIGINS[businessSite(business)]}/`
}

function address(business: Business, selectedBranch?: BusinessBranch) {
  const branch = selectedBranch ?? business.branches[0]
  if (!branch?.address) return undefined
  return {
    '@type': 'PostalAddress',
    streetAddress: addressLinesFor(branch.address).join(' '),
    addressLocality: branch.city,
    ...(branch.region ? { addressRegion: branch.region } : {}),
    ...(branch.postalCode ? { postalCode: branch.postalCode } : {}),
    addressCountry: 'NG',
  }
}

function baseBusiness(business: Business, branch?: BusinessBranch) {
  const phone = formatPhone(business.contact.phone)
  return {
    '@type': business.category === 'Bakery' ? 'Bakery' : 'LocalBusiness',
    name: businessDisplayName(business),
    description: businessDisplayDescription(business),
    url: businessHomeUrl(business),
    ...(phone ? { telephone: phone.replace(/\s/g, '') } : {}),
    ...(business.contact.email ? { email: business.contact.email } : {}),
    ...(address(business, branch) ? { address: address(business, branch) } : {}),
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
    url: `${SITE_ORIGINS.group}/`,
    logo: `${SITE_ORIGINS.group}/images/logo/gezeora-logo-primary.png`,
    areaServed: {
      '@type': 'Country',
      name: 'Nigeria',
    },
    subOrganization: businesses.map((business) => ({
      '@type': 'Organization',
      name: business.name,
      url: businessHomeUrl(business),
    })),
  }
}

export function businessJsonLd(business: Business, branch?: BusinessBranch) {
  return {
    '@context': 'https://schema.org',
    ...baseBusiness(business, branch),
  }
}

export interface OrderRegion {
  id: string
  label: string
}

/**
 * Regions an order/quote can be sent to. IDs match the branch region
 * slugs derived in businesses.ts (`branchRegionSlug`), so the selected
 * region resolves to that branch's WhatsApp number for the business.
 */
export const ORDER_REGIONS: OrderRegion[] = [
  { id: 'warri', label: 'Warri' },
  { id: 'port-harcourt', label: 'Port Harcourt' },
]

export interface OrderRegion {
  id: string
  label: string
}

/**
 * Regions an order/quote can be sent to. Only Warri is live for now;
 * add further regions here as they are built into the sites. The
 * WhatsApp number used on submit currently comes from each business's
 * own contact details (the Warri number for that business).
 */
export const ORDER_REGIONS: OrderRegion[] = [{ id: 'warri', label: 'Warri' }]

export function formatNaira(value: number) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(value)
}

export function priceLabel(price: number) {
  return price > 0 ? formatNaira(price) : 'Price on request'
}

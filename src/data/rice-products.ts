export interface RiceProduct {
  id: string
  name: string
  description: string
  packSize: string | null
  price: number | null
  confirmed: boolean
}

export const riceProducts: RiceProduct[] = []

export const confirmedRiceProducts = riceProducts.filter((product) => product.confirmed)

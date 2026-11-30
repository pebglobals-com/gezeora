import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { bakeryCartKey } from '@/data/bakery'

export interface CartLine {
  productId: string
  quantity: number
}

interface CartState {
  lines: CartLine[]
  add: (productId: string, quantity?: number) => void
  remove: (productId: string) => void
  setQuantity: (productId: string, quantity: number) => void
  clear: () => void
}

const MAX_QUANTITY = 99

function createBakeryCartStore() {
  return create<CartState>()(
    persist(
      (set) => ({
        lines: [],
        add: (productId, quantity = 1) =>
          set((state) => {
            const existing = state.lines.find((line) => line.productId === productId)
            if (existing) {
              return {
                lines: state.lines.map((line) =>
                  line.productId === productId
                    ? { ...line, quantity: Math.min(MAX_QUANTITY, line.quantity + quantity) }
                    : line,
                ),
              }
            }
            return {
              lines: [
                ...state.lines,
                { productId, quantity: Math.min(MAX_QUANTITY, Math.max(1, quantity)) },
              ],
            }
          }),
        remove: (productId) =>
          set((state) => ({ lines: state.lines.filter((line) => line.productId !== productId) })),
        setQuantity: (productId, quantity) =>
          set((state) => ({
            lines:
              quantity <= 0
                ? state.lines.filter((line) => line.productId !== productId)
                : state.lines.map((line) =>
                    line.productId === productId
                      ? { ...line, quantity: Math.min(MAX_QUANTITY, quantity) }
                      : line,
                  ),
          })),
        clear: () => set({ lines: [] }),
      }),
      { name: bakeryCartKey, version: 1 },
    ),
  )
}

export const useBakeryCartStore = createBakeryCartStore()

export function useBakeryCartCount() {
  return useBakeryCartStore((state) =>
    state.lines.reduce((total, line) => total + line.quantity, 0),
  )
}

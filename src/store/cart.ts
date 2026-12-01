import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { bakeryCartKey } from '@/data/bakery'
import type { BreadSizeOption } from '@/data/products'

export interface CartLine {
  productId: string
  quantity: number
  size?: BreadSizeOption
}

interface CartState {
  lines: CartLine[]
  add: (productId: string, quantity?: number, size?: BreadSizeOption) => void
  remove: (productId: string, size?: BreadSizeOption) => void
  setQuantity: (productId: string, quantity: number, size?: BreadSizeOption) => void
  clear: () => void
}

const MAX_QUANTITY = 99

function matches(line: CartLine, productId: string, size?: BreadSizeOption) {
  return line.productId === productId && line.size?.id === size?.id
}

function createBakeryCartStore() {
  return create<CartState>()(
    persist(
      (set) => ({
        lines: [],
        add: (productId, quantity = 1, size) =>
          set((state) => {
            const existing = state.lines.find((line) => matches(line, productId, size))
            if (existing) {
              return {
                lines: state.lines.map((line) =>
                  matches(line, productId, size)
                    ? { ...line, quantity: Math.min(MAX_QUANTITY, line.quantity + quantity) }
                    : line,
                ),
              }
            }
            return {
              lines: [
                ...state.lines,
                {
                  productId,
                  quantity: Math.min(MAX_QUANTITY, Math.max(1, quantity)),
                  ...(size ? { size } : {}),
                },
              ],
            }
          }),
        remove: (productId, size) =>
          set((state) => ({
            lines: state.lines.filter((line) => !matches(line, productId, size)),
          })),
        setQuantity: (productId, quantity, size) =>
          set((state) => ({
            lines:
              quantity <= 0
                ? state.lines.filter((line) => !matches(line, productId, size))
                : state.lines.map((line) =>
                    matches(line, productId, size)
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

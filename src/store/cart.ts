import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { bakeryCartKey } from '@/data/bakery'
import type { BreadSize } from '@/data/products'

export interface CartLine {
  productId: string
  quantity: number
  size?: BreadSize
}

interface CartState {
  lines: CartLine[]
  add: (productId: string, quantity?: number, size?: BreadSize) => void
  remove: (productId: string, size?: BreadSize) => void
  setQuantity: (productId: string, quantity: number, size?: BreadSize) => void
  clear: () => void
}

const MAX_QUANTITY = 99

function matches(line: CartLine, productId: string, size?: BreadSize) {
  return line.productId === productId && line.size === size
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

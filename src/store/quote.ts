import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { RICE_SLUG } from '@/data/rice'

export interface QuoteLine {
  productId: string
  quantity: number
}

interface QuoteState {
  lines: QuoteLine[]
  add: (productId: string) => void
  setQuantity: (productId: string, quantity: number) => void
  remove: (productId: string) => void
  clear: () => void
}

function createQuoteStore(slug: string) {
  return create<QuoteState>()(
    persist(
      (set) => ({
        lines: [],
        add: (productId) =>
          set((state) => ({
            lines: state.lines.some((line) => line.productId === productId)
              ? state.lines
              : [...state.lines, { productId, quantity: 1 }],
          })),
        setQuantity: (productId, quantity) =>
          set((state) => ({
            lines:
              quantity <= 0
                ? state.lines.filter((line) => line.productId !== productId)
                : state.lines.map((line) =>
                    line.productId === productId
                      ? { ...line, quantity: Math.min(999, quantity) }
                      : line,
                  ),
          })),
        remove: (productId) =>
          set((state) => ({ lines: state.lines.filter((line) => line.productId !== productId) })),
        clear: () => set({ lines: [] }),
      }),
      { name: `quote:${slug}`, version: 1 },
    ),
  )
}

export const useRiceQuoteStore = createQuoteStore(RICE_SLUG)

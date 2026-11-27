import { create } from 'zustand'

interface ToastData {
  id: number
  title: string
  description?: string
}

interface UIState {
  toast: ToastData | null
  showToast: (toast: Omit<ToastData, 'id'>) => void
  dismissToast: () => void
}

let nextId = 1

export const useUIStore = create<UIState>((set) => ({
  toast: null,
  showToast: (toast) => set({ toast: { ...toast, id: nextId++ } }),
  dismissToast: () => set({ toast: null }),
}))

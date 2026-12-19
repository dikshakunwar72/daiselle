import { create } from 'zustand'

let nextId = 1

/**
 * Toast notifications. Use anywhere:
 *   toast.success('Added to your shelf')
 *   toast.error('Could not save', 'Please try again.')
 */
export const useToastStore = create((set, get) => ({
  toasts: [],
  push: ({ title, message, tone = 'info', duration = 4500 }) => {
    const id = nextId++
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id, title, message, tone }] }))
    if (duration) window.setTimeout(() => get().dismiss(id), duration)
    return id
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

const make = (tone) => (title, message, opts) => useToastStore.getState().push({ title, message, tone, ...opts })

export const toast = {
  success: make('success'),
  info: make('info'),
  warning: make('warning'),
  error: make('error'),
}

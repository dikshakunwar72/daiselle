import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import * as auth from '@/services/auth'

/** Who is signed in on this browser. See services/auth.js. */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      register: async (fields) => {
        const user = await auth.register(fields)
        set({ user })
        return user
      },
      login: async (fields) => {
        const user = await auth.login(fields)
        set({ user })
        return user
      },
      logout: () => set({ user: null }),
      rename: (name) => {
        const user = auth.renameAccount(get().user.email, name)
        if (user) set({ user })
        return user
      },
      deleteAccount: () => {
        auth.deleteAccount(get().user.email)
        set({ user: null })
      },
    }),
    { name: 'daiselle-session', partialize: (s) => ({ user: s.user }) },
  ),
)

export const initialsOf = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || '?'

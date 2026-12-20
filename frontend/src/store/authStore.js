import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import * as auth from '@/services/auth'
import { api, connectSession, SERVER_ENABLED } from '@/services/apiClient'
import { startSync, stopSync } from '@/services/journalSync'
import { toast } from '@/store/toastStore'

/*
 * Who is signed in.
 *
 * With DAISELLE's server switched on (VITE_API_URL), accounts live on the
 * server and the session is a pair of tokens. Without it, accounts stay in
 * this browser (see services/auth.js).
 */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      access: null,
      refresh: null,

      register: async ({ name, email, password }) => {
        if (!SERVER_ENABLED) {
          const user = await auth.register({ name, email, password })
          set({ user })
          return user
        }
        const { data } = await api.post('/auth/register/', { name, email, password }, { skipAuth: true })
        set({ user: data.user, access: data.access, refresh: data.refresh })
        await startSync({ fresh: true })
        return data.user
      },

      login: async ({ email, password }) => {
        if (!SERVER_ENABLED) {
          const user = await auth.login({ email, password })
          set({ user })
          return user
        }
        const { data } = await api.post('/auth/token/', { email, password }, { skipAuth: true })
        set({ user: data.user, access: data.access, refresh: data.refresh })
        await startSync({ fresh: true })
        return data.user
      },

      logout: () => {
        const { refresh } = get()
        if (SERVER_ENABLED && refresh) api.post('/auth/logout/', { refresh }).catch(() => {})
        set({ user: null, access: null, refresh: null })
        if (SERVER_ENABLED) stopSync()
      },

      rename: async (name) => {
        if (!SERVER_ENABLED) {
          const user = auth.renameAccount(get().user.email, name)
          if (user) set({ user })
          return user
        }
        const { data } = await api.patch('/auth/me/', { name })
        set({ user: data })
        return data
      },

      /** Server only: changes the password; other devices are signed out, this one stays in. */
      changePassword: async ({ current, password }) => {
        const { data } = await api.post('/auth/password/change/', { current, password })
        set({ access: data.access, refresh: data.refresh })
      },

      deleteAccount: async () => {
        if (SERVER_ENABLED) await api.delete('/auth/me/')
        else auth.deleteAccount(get().user.email)
        set({ user: null, access: null, refresh: null })
        if (SERVER_ENABLED) stopSync()
      },
    }),
    {
      name: 'daiselle-session',
      partialize: (s) => ({ user: s.user, access: s.access, refresh: s.refresh }),
    },
  ),
)

if (SERVER_ENABLED) {
  connectSession({
    access: () => useAuthStore.getState().access,
    refresh: () => useAuthStore.getState().refresh,
    save: (tokens) => useAuthStore.setState(tokens),
    expired: () => {
      if (!useAuthStore.getState().user) return
      useAuthStore.setState({ user: null, access: null, refresh: null })
      stopSync()
      toast.info('Please sign in again', 'Your session ended, so your journal is safely back on the server.')
    },
  })

  // a session from an earlier visit: bring the journal up to date quietly
  const { user, refresh } = useAuthStore.getState()
  if (user && refresh) startSync()
  else if (user) useAuthStore.setState({ user: null })
}

export const initialsOf = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || '?'

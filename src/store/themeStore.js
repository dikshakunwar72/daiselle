import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const systemPrefersDark = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-color-scheme: dark)').matches

/** Apply the theme to <html>, with a short crossfade (skipped on first load). */
export function applyTheme(theme, { animate = true } = {}) {
  const root = document.documentElement
  if (animate) {
    root.classList.add('theme-transition')
    window.setTimeout(() => root.classList.remove('theme-transition'), 500)
  }
  root.classList.toggle('dark', theme === 'dark')
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((m) => m.setAttribute('content', theme === 'dark' ? '#1C2620' : '#FFF9EF'))
}

/**
 * Theme preference, remembered in localStorage under "daiselle-theme".
 * The inline script in index.html reads the same key before first paint.
 */
export const useThemeStore = create(
  persist(
    (set, get) => ({
      theme: systemPrefersDark() ? 'dark' : 'light',
      setTheme: (theme) => {
        applyTheme(theme)
        set({ theme })
      },
      toggleTheme: () => get().setTheme(get().theme === 'dark' ? 'light' : 'dark'),
    }),
    {
      name: 'daiselle-theme',
      partialize: (state) => ({ theme: state.theme }),
      onRehydrateStorage: () => (state) => {
        if (state) applyTheme(state.theme, { animate: false })
      },
    },
  ),
)

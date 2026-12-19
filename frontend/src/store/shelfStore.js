import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/*
 * The reader's shelf and favorites. For a signed-in reader with the server
 * on, services/journalSync.js keeps them in step with the account. Stores only what the reader chose; nothing is filled in.
 *
 * shelf entry: { id, title, authors, coverId, pageCount, status, currentPage,
 *                savedAt, startedAt, finishedAt }
 * status: 'want' | 'reading' | 'finished'
 */

export const STATUSES = [
  { value: 'want', label: 'Want to read' },
  { value: 'reading', label: 'Reading' },
  { value: 'finished', label: 'Finished' },
]
export const statusLabel = (s) => STATUSES.find((x) => x.value === s)?.label || 'Want to read'

const snapshot = (book) => ({
  id: book.id,
  title: book.title,
  authors: book.authors || [],
  coverId: book.coverId ?? null,
})

const now = () => new Date().toISOString()

export const useShelfStore = create(
  persist(
    (set, get) => ({
      saved: {},
      favorites: {}, // id -> { id, title, authors, coverId, addedAt }

      isSaved: (id) => Boolean(get().saved[id]),

      toggleSaved: (book) => {
        const saved = { ...get().saved }
        const wasSaved = Boolean(saved[book.id])
        if (wasSaved) delete saved[book.id]
        else
          saved[book.id] = {
            ...snapshot(book),
            pageCount: book.pagesMedian ?? book.pageCount ?? null,
            status: 'want',
            currentPage: 0,
            savedAt: now(),
            startedAt: null,
            finishedAt: null,
          }
        set({ saved })
        return !wasSaved
      },

      /** Moves a book to a shelf, adding it first if needed. */
      setStatus: (book, status) => {
        const saved = { ...get().saved }
        const prev = saved[book.id] || {
          ...snapshot(book),
          pageCount: book.pagesMedian ?? book.pageCount ?? null,
          currentPage: 0,
          savedAt: now(),
          startedAt: null,
          finishedAt: null,
        }
        const next = { ...prev, status }
        if (status === 'reading' && !prev.startedAt) next.startedAt = now()
        if (status === 'finished') {
          next.finishedAt = prev.finishedAt || now()
          if (prev.pageCount) next.currentPage = prev.pageCount
        } else next.finishedAt = null
        saved[book.id] = next
        set({ saved })
      },

      updateEntry: (id, patch) => {
        const entry = get().saved[id]
        if (!entry) return
        set({ saved: { ...get().saved, [id]: { ...entry, ...patch } } })
      },

      remove: (id) => {
        const saved = { ...get().saved }
        delete saved[id]
        set({ saved })
      },

      toggleFavorite: (book) => {
        const favorites = { ...get().favorites }
        const was = Boolean(favorites[book.id])
        if (was) delete favorites[book.id]
        else favorites[book.id] = { ...snapshot(book), addedAt: now() }
        set({ favorites })
        return !was
      },

      replaceAll: ({ saved = {}, favorites = {} }) => set({ saved, favorites }),
    }),
    {
      name: 'daiselle-shelf',
      version: 1,
      migrate: (state, version) => {
        if (version < 1) {
          const saved = {}
          for (const [id, b] of Object.entries(state?.saved || {}))
            saved[id] = { pageCount: null, status: 'want', currentPage: 0, startedAt: null, finishedAt: null, ...b }
          return { saved, favorites: {} }
        }
        return state
      },
    },
  ),
)

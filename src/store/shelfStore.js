import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * The reader's saved books, kept in this browser until accounts exist
 * (Step 8 syncs them to the Django API). Stores only what the reader chose.
 */
export const useShelfStore = create(
  persist(
    (set, get) => ({
      saved: {}, // id -> { id, title, authors, coverId, savedAt }
      isSaved: (id) => Boolean(get().saved[id]),
      toggleSaved: (book) => {
        const saved = { ...get().saved }
        const wasSaved = Boolean(saved[book.id])
        if (wasSaved) delete saved[book.id]
        else
          saved[book.id] = {
            id: book.id,
            title: book.title,
            authors: book.authors || [],
            coverId: book.coverId ?? null,
            savedAt: new Date().toISOString(),
          }
        set({ saved })
        return !wasSaved
      },
    }),
    { name: 'daiselle-shelf' },
  ),
)

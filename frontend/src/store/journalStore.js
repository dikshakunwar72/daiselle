import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/*
 * Saved quotes and yearly reading goals, kept in this browser.
 * quote: { id, text, bookTitle, author, bookId, page, note, createdAt }
 */
export const useJournalStore = create(
  persist(
    (set, get) => ({
      quotes: [],
      goals: {}, // year -> number of books

      addQuote: (quote) => {
        const q = { ...quote, id: crypto.randomUUID(), createdAt: new Date().toISOString() }
        set({ quotes: [q, ...get().quotes] })
        return q
      },
      updateQuote: (id, patch) => set({ quotes: get().quotes.map((q) => (q.id === id ? { ...q, ...patch } : q)) }),
      removeQuote: (id) => set({ quotes: get().quotes.filter((q) => q.id !== id) }),

      setGoal: (year, books) => {
        const goals = { ...get().goals }
        if (books > 0) goals[year] = books
        else delete goals[year]
        set({ goals })
      },

      replaceAll: ({ quotes = [], goals = {} }) => set({ quotes, goals }),
    }),
    { name: 'daiselle-journal' },
  ),
)

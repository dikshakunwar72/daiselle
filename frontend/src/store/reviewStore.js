import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/*
 * Reviews written by DAISELLE readers, kept in this browser when the site
 * runs without its server (with it, see components/reviews/useReviews.js),
 * so a reader sees only the reviews written here. Every
 * review is a real one written by a signed-in reader; nothing is seeded.
 *
 * review: { id, bookId, bookTitle, bookAuthor, coverId, userId, userName,
 *           rating (1-5), text, spoiler, createdAt, updatedAt }
 */
export const useReviewStore = create(
  persist(
    (set, get) => ({
      reviews: [],

      save: ({ book, user, rating, text, spoiler }) => {
        const existing = get().reviews.find((r) => r.bookId === book.id && r.userId === user.id)
        const time = new Date().toISOString()
        if (existing) {
          const updated = { ...existing, rating, text: text.trim(), spoiler, userName: user.name, updatedAt: time }
          set({ reviews: get().reviews.map((r) => (r.id === existing.id ? updated : r)) })
          return updated
        }
        const review = {
          id: crypto.randomUUID(),
          bookId: book.id,
          bookTitle: book.title,
          bookAuthor: book.authors?.[0] || null,
          coverId: book.coverId ?? null,
          userId: user.id,
          userName: user.name,
          rating,
          text: text.trim(),
          spoiler,
          createdAt: time,
          updatedAt: null,
        }
        set({ reviews: [review, ...get().reviews] })
        return review
      },

      remove: (id) => set({ reviews: get().reviews.filter((r) => r.id !== id) }),
      renameAuthor: (userId, userName) =>
        set({ reviews: get().reviews.map((r) => (r.userId === userId ? { ...r, userName } : r)) }),
      removeByUser: (userId) => set({ reviews: get().reviews.filter((r) => r.userId !== userId) }),
    }),
    { name: 'daiselle-reviews' },
  ),
)

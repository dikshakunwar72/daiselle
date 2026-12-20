import { useCallback, useEffect, useMemo, useState } from 'react'
import { create } from 'zustand'
import { api, SERVER_ENABLED, toFriendlyError } from '@/services/apiClient'
import { useAuthStore } from '@/store/authStore'
import { useReviewStore } from '@/store/reviewStore'

/*
 * DAISELLE reader reviews.
 *
 * With the server switched on, reviews are shared between every reader and
 * come from /api/reviews/. Without it, they are the ones written in this
 * browser (store/reviewStore.js). The hooks give the same shape either way.
 */

// bumped after any write, so every list showing reviews loads again
const useChanges = create(() => ({ n: 0 }))
const changed = () => useChanges.setState((s) => ({ n: s.n + 1 }))

const newestFirst = (a, b) => b.createdAt.localeCompare(a.createdAt)

/** Loads a server URL and reloads it after any review changes. */
function useServer(url, { enabled = true, auth = false } = {}) {
  const n = useChanges((s) => s.n)
  const [tick, setTick] = useState(0)
  const [state, setState] = useState({ status: 'loading', data: null, error: null })

  useEffect(() => {
    if (!enabled || !url) return
    let live = true
    setState((s) => ({ ...s, status: s.data ? 'success' : 'loading' }))
    api
      .get(url, { skipAuth: !auth })
      .then((r) => live && setState({ status: 'success', data: r.data, error: null }))
      .catch((err) => {
        if (!live) return
        if (err.response?.status === 404) setState({ status: 'success', data: null, error: null })
        else setState({ status: 'error', data: null, error: toFriendlyError(err) })
      })
    return () => {
      live = false
    }
  }, [url, enabled, auth, n, tick])

  return { ...state, retry: () => setTick((t) => t + 1) }
}

/* ------------------------------------------------------------ writes */

export async function saveReview({ book, user, rating, text, spoiler }) {
  if (!SERVER_ENABLED) return useReviewStore.getState().save({ book, user, rating, text, spoiler })
  const { data } = await api.put(`/reviews/mine/${book.id}/`, {
    bookTitle: book.title,
    bookAuthor: book.authors?.[0] || null,
    coverId: book.coverId ?? null,
    rating,
    text: text.trim(),
    spoiler,
  })
  changed()
  return data
}

export async function deleteReview(review) {
  if (!SERVER_ENABLED) return useReviewStore.getState().remove(review.id)
  await api.delete(`/reviews/mine/${review.bookId}/`)
  changed()
}

export const REPORT_REASONS = [
  ['spam', 'Spam or advertising'],
  ['abuse', 'Rude, hateful or harassing'],
  ['spoiler', 'Spoilers that aren’t marked'],
  ['off_topic', 'Not about this book'],
  ['other', 'Something else'],
]

/** Server only: tells the admins a review breaks the rules. */
export async function reportReview(review, { reason, note }) {
  await api.post(`/reviews/${review.id}/report/`, { reason, note: note.trim() })
}

/* ------------------------------------------------------------- reads */

/** Every review of one book, the reader's own review, and the count and average. */
export function useBookReviews(bookId) {
  const user = useAuthStore((s) => s.user)
  const local = useReviewStore((s) => s.reviews)

  // server: pages of 20, plus the reader's own review wherever it falls
  const [pages, setPages] = useState(1)
  const [extra, setExtra] = useState({ list: [], next: null, loading: false })
  const first = useServer(`/reviews/book/${bookId}/`, { enabled: SERVER_ENABLED })
  const own = useServer(`/reviews/mine/${bookId}/`, { enabled: SERVER_ENABLED && Boolean(user), auth: true })

  useEffect(() => {
    setPages(1)
    setExtra({ list: [], next: null, loading: false })
  }, [bookId, first.data])

  const loadMore = useCallback(async () => {
    const next = extra.next || (pages === 1 && first.data?.next)
    if (!next) return
    setExtra((e) => ({ ...e, loading: true }))
    try {
      const { data } = await api.get(next, { skipAuth: true, baseURL: '' })
      setExtra((e) => ({ list: [...e.list, ...data.results], next: data.next, loading: false }))
      setPages((p) => p + 1)
    } catch {
      setExtra((e) => ({ ...e, loading: false }))
    }
  }, [extra.next, pages, first.data])

  return useMemo(() => {
    if (!SERVER_ENABLED) {
      const reviews = local.filter((r) => r.bookId === bookId).sort(newestFirst)
      const count = reviews.length
      return {
        status: 'success',
        reviews,
        mine: user ? reviews.find((r) => r.userId === user.id) || null : null,
        count,
        average: count ? reviews.reduce((s, r) => s + r.rating, 0) / count : null,
        hasMore: false,
        loadingMore: false,
        loadMore,
        retry: () => {},
      }
    }
    const reviews = [...(first.data?.results || []), ...extra.list]
    return {
      status: first.status === 'error' ? 'error' : first.data ? 'success' : 'loading',
      error: first.error,
      reviews,
      mine: user ? own.data || null : null,
      count: first.data?.summary?.count ?? 0,
      average: first.data?.summary?.average ?? null,
      hasMore: Boolean(pages === 1 ? first.data?.next : extra.next),
      loadingMore: extra.loading,
      loadMore,
      retry: first.retry,
    }
  }, [local, bookId, user, first, own.data, extra, pages, loadMore])
}

/** The newest reviews across all books. */
export function useRecentReviews(limit = 3) {
  const local = useReviewStore((s) => s.reviews)
  const server = useServer(`/reviews/recent/?limit=${limit}`, { enabled: SERVER_ENABLED })
  return useMemo(() => {
    if (!SERVER_ENABLED) return { status: 'success', reviews: [...local].sort(newestFirst).slice(0, limit) }
    return { status: server.status, reviews: server.data || [], error: server.error, retry: server.retry }
  }, [local, limit, server])
}

/** Every review the signed-in reader has written. */
export function useMyReviews() {
  const user = useAuthStore((s) => s.user)
  const local = useReviewStore((s) => s.reviews)
  const server = useServer('/reviews/mine/', { enabled: SERVER_ENABLED && Boolean(user), auth: true })
  return useMemo(() => {
    if (!user) return { status: 'success', reviews: [] }
    if (!SERVER_ENABLED) return { status: 'success', reviews: local.filter((r) => r.userId === user.id).sort(newestFirst) }
    return { status: server.status, reviews: server.data || [], error: server.error, retry: server.retry }
  }, [user, local, server])
}

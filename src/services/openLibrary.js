import axios from 'axios'

/**
 * Open Library (https://openlibrary.org/developers/api): free, no key,
 * real covers and bibliographic data. Used until the Django backend exists.
 */
export const openLibrary = axios.create({
  baseURL: 'https://openlibrary.org',
  timeout: 15000,
})

export const OPEN_LIBRARY_SOURCE = {
  name: 'Open Library',
  url: 'https://openlibrary.org',
}

/**
 * Cover image URL. Returns null when there is no cover, so the UI can show
 * an honest "no cover" placeholder instead of a made-up one.
 * size: 'S' | 'M' | 'L'
 */
export function coverUrl({ coverId, isbn, olid } = {}, size = 'M') {
  // ?default=false makes Open Library return 404 instead of a blank image.
  if (coverId) return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg?default=false`
  if (isbn) return `https://covers.openlibrary.org/b/isbn/${isbn}-${size}.jpg?default=false`
  if (olid) return `https://covers.openlibrary.org/b/olid/${olid}-${size}.jpg?default=false`
  return null
}

export function authorPhotoUrl(authorKey, size = 'M') {
  if (!authorKey) return null
  const id = authorKey.replace('/authors/', '')
  return `https://covers.openlibrary.org/a/olid/${id}-${size}.jpg?default=false`
}

/**
 * Real reader ratings for a work, from Open Library's own users.
 * Returns nulls (never estimates) when there are none.
 */
export async function getWorkRatings(workKey, { signal } = {}) {
  const { data } = await openLibrary.get(`${workKey}/ratings.json`, { signal })
  const count = data?.summary?.count ?? 0
  return {
    source: OPEN_LIBRARY_SOURCE.name,
    url: `${OPEN_LIBRARY_SOURCE.url}${workKey}`,
    average: count > 0 ? data.summary.average : null,
    scale: 5,
    ratingsCount: count > 0 ? count : null,
    reviewsCount: null, // Open Library has no written-review counts
    counts: count > 0 ? data.counts : null,
    verifiedAt: new Date().toISOString(),
  }
}

/** Search works. Returns Open Library's own documents, unmodified. */
export async function searchWorks(params, { signal } = {}) {
  const { data } = await openLibrary.get('/search.json', { params, signal })
  return data
}

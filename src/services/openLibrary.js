import axios from 'axios'

/**
 * Open Library (https://openlibrary.org/developers/api): free, no key,
 * real covers and bibliographic data. Used until the Django backend exists.
 */
export const openLibrary = axios.create({
  baseURL: 'https://openlibrary.org',
  timeout: 20000,
})

export const OPEN_LIBRARY_SOURCE = {
  name: 'Open Library',
  url: 'https://openlibrary.org',
}

/* ---------------------------------------------------------------- caching */

const cache = new Map()
const TTL = 10 * 60 * 1000

/**
 * GET with a 10-minute in-memory cache, so returning to a page doesn't
 * re-fetch. Failed requests are not cached.
 */
async function cachedGet(url, params = {}, { signal } = {}) {
  const key = `${url}?${new URLSearchParams(params)}`
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < TTL) return hit.promise
  const promise = openLibrary.get(url, { params, signal }).then((r) => r.data)
  cache.set(key, { at: Date.now(), promise })
  promise.catch(() => cache.delete(key))
  return promise
}

/* ------------------------------------------------------------------ images */

/**
 * Cover image URL. Returns null when there is no cover, so the UI shows an
 * honest "no cover" card instead of a made-up one.
 * size: 'S' | 'M' | 'L'
 */
export function coverUrl({ coverId, isbn, olid } = {}, size = 'M') {
  // ?default=false makes Open Library return 404 instead of a blank image.
  if (coverId) return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg?default=false`
  if (isbn) return `https://covers.openlibrary.org/b/isbn/${isbn}-${size}.jpg?default=false`
  if (olid && olid.endsWith('M')) return `https://covers.openlibrary.org/b/olid/${olid}-${size}.jpg?default=false`
  return null
}

export function authorPhotoUrl(authorKey, size = 'M') {
  if (!authorKey) return null
  const id = authorKey.replace('/authors/', '')
  return `https://covers.openlibrary.org/a/olid/${id}-${size}.jpg?default=false`
}

/* ------------------------------------------------------------ normalizing */

export const SEARCH_FIELDS = [
  'key',
  'title',
  'author_name',
  'author_key',
  'cover_i',
  'first_publish_year',
  'ratings_average',
  'ratings_count',
  'edition_count',
].join(',')

/** Strip "/works/" so ids work in our URLs: /books/OL66554W */
export const workId = (key = '') => key.split('/').pop()

/**
 * Turn an Open Library search/trending document into DAISELLE's book shape.
 * Only fields Open Library actually returned are set; nothing is filled in.
 */
export function normalizeWork(doc) {
  const hasRatings = (doc.ratings_count ?? 0) > 0
  return {
    id: workId(doc.key),
    key: doc.key,
    title: doc.title,
    authors: doc.author_name || [],
    authorKeys: doc.author_key || [],
    year: doc.first_publish_year ?? null,
    coverId: doc.cover_i ?? null,
    editionCount: doc.edition_count ?? null,
    rating: hasRatings
      ? { source: OPEN_LIBRARY_SOURCE.name, average: doc.ratings_average, scale: 5, count: doc.ratings_count }
      : null,
  }
}

/* ---------------------------------------------------------------- queries */

/** Search works. `params` are Open Library search params (q, sort, limit…). */
export async function searchBooks(params, opts) {
  const data = await cachedGet('/search.json', { fields: SEARCH_FIELDS, ...params }, opts)
  return { total: data.numFound ?? 0, books: (data.docs || []).map(normalizeWork) }
}

/** Open Library's trending works. period: 'daily' | 'weekly' | 'monthly' | 'yearly' */
export async function getTrending(period = 'weekly', limit = 10, opts) {
  const data = await cachedGet(`/trending/${period}.json`, { limit }, opts)
  return (data.works || []).map(normalizeWork)
}

/** Fetch specific works by key, preserving the given order. */
export async function getWorksByKeys(keys, opts) {
  if (!keys.length) return []
  const q = `key:(${keys.map((k) => (k.startsWith('/works/') ? k : `/works/${k}`)).join(' OR ')})`
  const { books } = await searchBooks({ q, limit: keys.length }, opts)
  const byKey = new Map(books.map((b) => [b.key, b]))
  return keys.map((k) => byKey.get(k.startsWith('/works/') ? k : `/works/${k}`)).filter(Boolean)
}

/** An author's record: name, dates, bio and photo, exactly as Open Library has them. */
export async function getAuthor(authorId, opts) {
  const id = authorId.replace('/authors/', '')
  const a = await cachedGet(`/authors/${id}.json`, {}, opts)
  const bio = typeof a.bio === 'string' ? a.bio : a.bio?.value || null
  return {
    id,
    key: `/authors/${id}`,
    name: a.name,
    birthDate: a.birth_date || null,
    deathDate: a.death_date || null,
    bio,
    hasPhoto: Array.isArray(a.photos) && a.photos.some((p) => p > 0),
    wikidata: a.remote_ids?.wikidata || null,
    url: `${OPEN_LIBRARY_SOURCE.url}/authors/${id}`,
  }
}

/** An author's most-read works on Open Library. */
export function getAuthorWorks(authorId, limit = 4, opts) {
  const id = authorId.replace('/authors/', '')
  return searchBooks({ q: `author_key:${id}`, sort: 'readinglog', limit }, opts)
}

/** Works Open Library tags with a fictional character (its "person" subject). */
export function getCharacterWorks(name, limit = 4, opts) {
  return searchBooks({ q: `person:"${name}"`, sort: 'readinglog', limit }, opts)
}

/**
 * Real reader ratings for a work, from Open Library's own users.
 * Returns nulls (never estimates) when there are none.
 */
export async function getWorkRatings(workKey, { signal } = {}) {
  const data = await cachedGet(`${workKey}/ratings.json`, {}, { signal })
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

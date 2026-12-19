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

/* ------------------------------------------------------------- book page */

/** Extra fields for one work's summary on the book page. */
const DETAIL_FIELDS = [
  SEARCH_FIELDS,
  'subtitle',
  'language',
  'number_of_pages_median',
  'want_to_read_count',
  'currently_reading_count',
  'already_read_count',
].join(',')

/** Tidy an Open Library description: drop source footnotes and markdown links. */
export function cleanDescription(raw) {
  const text = typeof raw === 'string' ? raw : raw?.value
  if (!text) return null
  return (
    text
      .replace(/\r\n?/g, '\n')
      .split(/\n\s*(?:-{3,}|\*{3,}|_{3,})\s*(?:\n|$)/)[0] // footnotes and "Contains" lists follow a rule
      .replace(/\*\*([^*]+)\*\*/g, '$1') // **bold** → bold
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // [text](url) → text
      .replace(/\[([^\]]+)\]\[\d+\]/g, '$1') // [text][1] → text
      .replace(/^\s*\[\d+\]:.*$/gm, '') // [1]: https://…
      .replace(/\(\s*\[?source\]?[^)]*\)/gi, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim() || null
  )
}

/** An edition id (…M) → its work id (…W), or null. */
export async function getWorkIdForEdition(editionId, opts) {
  const data = await cachedGet(`/books/${editionId}.json`, {}, opts)
  const key = data?.works?.[0]?.key
  return key ? workId(key) : null
}

/**
 * Everything Open Library knows about one work, for the book page.
 * Values Open Library doesn't have stay null or empty.
 */
export async function getWork(id, opts) {
  const key = `/works/${id}`
  const [work, search] = await Promise.all([
    cachedGet(`${key}.json`, {}, opts),
    cachedGet('/search.json', { q: `key:${key}`, fields: DETAIL_FIELDS, limit: 1 }, opts).catch(() => null),
  ])
  if (work?.type?.key === '/type/redirect' && work.location) {
    return { redirectTo: workId(work.location) }
  }
  const doc = search?.docs?.[0] || null
  const base = doc ? normalizeWork(doc) : { id, key, authors: [], authorKeys: [], rating: null }
  const authorKeys = base.authorKeys.length
    ? base.authorKeys
    : (work.authors || []).map((a) => workId(a.author?.key || a.key || '')).filter(Boolean)
  return {
    ...base,
    id,
    key,
    title: work.title || base.title,
    subtitle: work.subtitle || doc?.subtitle || null,
    authorKeys,
    description: cleanDescription(work.description),
    coverId: (work.covers || []).find((c) => c > 0) ?? base.coverId ?? null,
    // the earliest edition year from search is more reliable than the work's own field
    year: base.year ?? (Number.parseInt(work.first_publish_date, 10) || null),
    pagesMedian: doc?.number_of_pages_median ?? null,
    languages: doc?.language || [],
    subjects: work.subjects || [],
    people: work.subject_people || [],
    places: work.subject_places || [],
    times: work.subject_times || [],
    links: (work.links || []).filter((l) => l?.url && l?.title),
    shelves: doc
      ? {
          wantToRead: doc.want_to_read_count ?? null,
          reading: doc.currently_reading_count ?? null,
          read: doc.already_read_count ?? null,
        }
      : null,
    url: `${OPEN_LIBRARY_SOURCE.url}${key}`,
  }
}

/** Editions of a work that have real publication details, newest first. */
export async function getWorkEditions(id, limit = 8, opts) {
  const data = await cachedGet(`/works/${id}/editions.json`, { limit: 60 }, opts)
  const editions = (data.entries || [])
    .filter((e) => e.publish_date && (e.publishers?.length || e.number_of_pages))
    .map((e) => ({
      id: workId(e.key),
      title: e.title,
      publisher: e.publishers?.[0] || null,
      date: e.publish_date,
      year: Number.parseInt(String(e.publish_date).match(/\d{4}/)?.[0], 10) || null,
      pages: e.number_of_pages || null,
      languages: (e.languages || []).map((l) => workId(l.key)),
      isbn: e.isbn_13?.[0] || e.isbn_10?.[0] || null,
      format: e.physical_format || null,
      coverId: (e.covers || []).find((c) => c > 0) ?? null,
      url: `${OPEN_LIBRARY_SOURCE.url}${e.key}`,
    }))
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0))
  return { total: data.size ?? editions.length, editions: editions.slice(0, limit) }
}

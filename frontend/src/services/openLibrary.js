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

/*
 * Search results are also kept in the browser for an hour, so a refresh or a
 * return visit shows them at once instead of waiting on Open Library again.
 */
const STORE_KEY = 'daiselle-ol-cache'
const STORE_TTL = 60 * 60 * 1000
const STORE_MAX = 40
const STORED = /^\/(search\.json|trending\/|subjects\/)/

function readStore() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || {}
  } catch {
    return {}
  }
}

function writeStore(key, data) {
  try {
    const store = readStore()
    store[key] = { at: Date.now(), data }
    const keys = Object.keys(store).sort((a, b) => store[b].at - store[a].at)
    for (const k of keys.slice(STORE_MAX)) delete store[k]
    localStorage.setItem(STORE_KEY, JSON.stringify(store))
  } catch {
    // storage full or blocked: the in-memory cache still works
  }
}

/**
 * GET with a 10-minute in-memory cache (and the one-hour browser cache for
 * searches), so returning to a page doesn't re-fetch. Failures aren't cached.
 */
async function cachedGet(url, params = {}, { signal } = {}) {
  const key = `${url}?${new URLSearchParams(params)}`
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < TTL) return hit.promise
  const persist = STORED.test(url)
  if (persist) {
    const stored = readStore()[key]
    if (stored && Date.now() - stored.at < STORE_TTL) {
      const promise = Promise.resolve(stored.data)
      cache.set(key, { at: stored.at, promise })
      return promise
    }
  }
  const promise = openLibrary.get(url, { params, signal }).then((r) => {
    if (persist) writeStore(key, r.data)
    return r.data
  })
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

/*
 * Totals (books in a language, works in a subject). Open Library takes a
 * second or more to count each one and they barely move, so they are kept in
 * this browser for a week and asked for at most four at a time.
 */
const COUNTS_KEY = 'daiselle-ol-counts'
const COUNTS_TTL = 7 * 24 * 60 * 60 * 1000
const COUNTS_AT_ONCE = 4
let countsRunning = 0
const countsWaiting = []

function readCounts() {
  try {
    return JSON.parse(localStorage.getItem(COUNTS_KEY)) || {}
  } catch {
    return {}
  }
}

async function fewAtATime(task) {
  if (countsRunning >= COUNTS_AT_ONCE) await new Promise((resolve) => countsWaiting.push(resolve))
  countsRunning++
  try {
    return await task()
  } finally {
    countsRunning--
    countsWaiting.shift()?.()
  }
}

async function weeklyCount(name, url, params, signal) {
  const saved = readCounts()[name]
  if (saved && Date.now() - saved.at < COUNTS_TTL) return saved.total
  const data = await fewAtATime(async () => {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
    return (await openLibrary.get(url, { params, signal })).data
  })
  const total = data.numFound ?? data.work_count ?? null
  try {
    if (total != null) localStorage.setItem(COUNTS_KEY, JSON.stringify({ ...readCounts(), [name]: { at: Date.now(), total } }))
  } catch {
    // storage full or blocked: it will simply be counted again next time
  }
  return total
}

/** How many books have an edition in a language (Open Library language code). */
export const countBooksInLanguage = (code, { signal } = {}) =>
  weeklyCount(`language:${code}`, '/search.json', { q: '*:*', language: code, limit: 1, fields: 'key' }, signal).then((n) => n ?? 0)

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
      .replace(/(^|[\s("'])\*([^*\n]+)\*(?=[\s.,;:!?)"']|$)/g, '$1$2') // *italic* → italic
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

/* ---------------------------------------------------------------- authors */

/** Keeps ids and names safe inside a Solr query. */
const quoted = (s = '') => `"${String(s).replace(/["\\]/g, ' ').trim()}"`

/**
 * An author search document → DAISELLE's author shape. Reader numbers and
 * ratings are Open Library's own; missing values stay null.
 */
export function normalizeAuthorDoc(doc) {
  const id = workId(doc.key)
  const count = doc.ratings_count ?? 0
  return {
    id,
    key: `/authors/${id}`,
    name: doc.name,
    birthDate: doc.birth_date || null,
    deathDate: doc.death_date || null,
    topWork: doc.top_work || null,
    workCount: doc.work_count ?? null,
    topSubjects: doc.top_subjects || [],
    readers: doc.readinglog_count || null,
    shelves: {
      wantToRead: doc.want_to_read_count || null,
      reading: doc.currently_reading_count || null,
      read: doc.already_read_count || null,
    },
    rating: count > 0 && doc.ratings_average
      ? { source: OPEN_LIBRARY_SOURCE.name, average: doc.ratings_average, scale: 5, count }
      : null,
  }
}

/** Search authors by name. page is 1-based. */
export async function searchAuthors(q, { page = 1, limit = 24 } = {}, opts) {
  const data = await cachedGet('/search/authors.json', { q, limit, offset: (page - 1) * limit }, opts)
  return { total: data.numFound ?? 0, authors: (data.docs || []).map(normalizeAuthorDoc) }
}

/** Fetch authors by id in one request, keeping the given order. */
export async function getAuthorsByIds(ids, opts) {
  if (!ids.length) return []
  const q = `key:(${ids.map((id) => `/authors/${id}`).join(' OR ')})`
  const data = await cachedGet('/search/authors.json', { q, limit: ids.length }, opts)
  const byId = new Map((data.docs || []).map((d) => [workId(d.key), normalizeAuthorDoc(d)]))
  return ids.map((id) => byId.get(id)).filter(Boolean)
}

/** Reader numbers, top work and subjects for one author (null if Open Library has none). */
export async function getAuthorStats(authorId, opts) {
  const [stats] = await getAuthorsByIds([authorId.replace('/authors/', '')], opts)
  return stats || null
}

/**
 * Authors of the most-read books on Open Library, in order of their
 * most-read book. Open Library can't sort authors by readers directly.
 */
export async function getMostReadAuthors(limit = 24, { exclude = [] } = {}, opts) {
  const data = await cachedGet('/search.json', { q: 'readinglog_count:[100 TO *]', sort: 'readinglog', limit: 200, fields: 'author_key,author_name' }, opts)
  const skip = new Set(exclude)
  const ids = []
  for (const doc of data.docs || []) {
    const id = doc.author_key?.[0]
    if (id && !ids.includes(id) && !skip.has(doc.author_name?.[0])) ids.push(id)
    if (ids.length >= limit) break
  }
  return getAuthorsByIds(ids, opts)
}

/** An author's full Open Library record, for the profile page. */
export async function getAuthorProfile(authorId, opts) {
  const id = authorId.replace('/authors/', '')
  const a = await cachedGet(`/authors/${id}.json`, {}, opts)
  if (a?.type?.key === '/type/redirect' && a.location) return { redirectTo: workId(a.location) }
  const seen = new Set([a.name?.toLowerCase()])
  const alternateNames = (a.alternate_names || []).filter((n) => {
    const k = n.toLowerCase()
    // drop mis-encoded copies (they contain U+FFFD) and repeats
    // catalogue forms such as "Austen, Jane, 1775-1817" aren't pen names
    if (!n.trim() || n.includes('\uFFFD') || /[\d()]/.test(n) || seen.has(k)) return false
    seen.add(k)
    return true
  })
  return {
    id,
    key: `/authors/${id}`,
    name: a.name,
    fullerName: a.fuller_name && a.fuller_name !== a.name ? a.fuller_name : null,
    birthDate: a.birth_date || null,
    deathDate: a.death_date || null,
    bio: cleanDescription(a.bio),
    hasPhoto: Array.isArray(a.photos) && a.photos.some((p) => p > 0),
    alternateNames,
    links: (a.links || []).filter((l) => l?.url && l?.title),
    wikipedia: typeof a.wikipedia === 'string' ? a.wikipedia : null,
    wikidata: /^Q\d+$/.test(a.remote_ids?.wikidata || '') ? a.remote_ids.wikidata : null,
    url: `${OPEN_LIBRARY_SOURCE.url}/authors/${id}`,
  }
}

/** One page of an author's works. sort: readinglog | rating | new | old */
export function getAuthorWorksPage(authorId, { page = 1, limit = 18, sort = 'readinglog' } = {}, opts) {
  const id = authorId.replace('/authors/', '')
  return searchBooks({ q: `author_key:${id}`, sort, limit, page }, opts)
}

/* ------------------------------------------------------------- characters */

/** Real people are tagged with life dates, e.g. "George Orwell (1903-1950)". */
const LIFE_DATES = /\(\s*\d{3,4}\s*-/
const tidyPerson = (p) => p.replace(/\s*\((fictitious|fictional) character\)\s*$/i, '').trim()

/**
 * Names that Open Library readers tagged as people in books, matching a
 * search. Most are fictional characters, but the tag can also name real
 * people a book is about, so the UI labels these as "tagged names".
 */
export async function searchCharacterTags(term, opts) {
  const words = term.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const q = `person:(${words.map((w) => w.replace(/[^\p{L}\p{N}'-]/gu, '')).filter(Boolean).join(' AND ')})`
  const data = await cachedGet('/search.json', { q, limit: 100, fields: 'person' }, opts)
  const counts = new Map()
  for (const doc of data.docs || []) {
    for (const name of new Set((doc.person || []).map(tidyPerson))) {
      const k = name.toLowerCase()
      if (!name || LIFE_DATES.test(name) || !words.every((w) => k.includes(w))) continue
      const entry = counts.get(k) || { name, books: 0 }
      entry.books += 1
      counts.set(k, entry)
    }
  }
  return [...counts.values()].sort((a, b) => b.books - a.books).slice(0, 24)
}

/** One page of works tagged with a character. */
export function getCharacterWorksPage(name, { page = 1, limit = 18 } = {}, opts) {
  return searchBooks({ q: `person:${quoted(name)}`, sort: 'readinglog', limit, page }, opts)
}

/**
 * What else is tagged in the books featuring a character: the people
 * who share their pages, and the places their stories happen.
 */
export async function getCharacterCompany(name, opts) {
  const data = await cachedGet('/search.json', { q: `person:${quoted(name)}`, sort: 'readinglog', limit: 100, fields: 'key,person,place' }, opts)
  const self = name.toLowerCase()
  const tally = (field) => {
    const counts = new Map()
    for (const doc of data.docs || []) {
      for (const raw of new Set(doc[field] || [])) {
        const v = field === 'person' ? tidyPerson(raw) : raw.trim()
        const k = v.toLowerCase()
        if (!v || k === self || (field === 'person' && LIFE_DATES.test(v))) continue
        const entry = counts.get(k) || { name: v, books: 0 }
        entry.books += 1
        counts.set(k, entry)
      }
    }
    // a name tagged on a single book is often noise
    return [...counts.values()].filter((e) => e.books > 1 || (data.docs || []).length < 4).sort((a, b) => b.books - a.books).slice(0, 16)
  }
  return {
    total: data.numFound ?? 0,
    workIds: (data.docs || []).map((d) => workId(d.key)),
    people: tally('person'),
    places: tally('place'),
  }
}

/* --------------------------------------------------------------- subjects */

/* Names Open Library stored with broken encoding (replacement or lone surrogate characters). */
const BROKEN_TEXT = /[\uFFFD\uD800-\uDFFF]/

/**
 * Everything Open Library's subjects API knows about a subject: how many
 * works carry it, related subjects, places, times, its most prolific
 * authors, languages and how many works were first published each year.
 * key: e.g. "fantasy", "science_fiction"
 */
export async function getSubject(key, opts) {
  const d = await cachedGet(`/subjects/${encodeURIComponent(key)}.json`, { details: 'true', limit: 0 }, opts)
  const named = (list = []) => list.filter((x) => x?.name && !BROKEN_TEXT.test(x.name))
  const thisYear = new Date().getFullYear()
  return {
    key,
    name: d.name,
    workCount: d.work_count ?? 0,
    subjects: named(d.subjects),
    places: named(d.places),
    times: named(d.times),
    people: named(d.people),
    authors: named(d.authors).map((a) => ({ id: workId(a.key), name: a.name, count: a.count })),
    languages: (d.languages || []).filter((l) => l?.key || l?.name).map((l) => ({ code: workId(l.key || l.name), count: l.count })),
    // years after this one are cataloguing mistakes or announced editions
    history: (d.publishing_history || [])
      .filter(([year, count]) => year >= 1500 && year <= thisYear && count > 0)
      .map(([year, count]) => ({ year, count })),
    url: `${OPEN_LIBRARY_SOURCE.url}/subjects/${key}`,
  }
}

/** Just the number of works carrying a subject (a light request, for directory tiles). */
export function getSubjectCount(key, { signal } = {}) {
  return weeklyCount(`subject:${key}`, `/subjects/${encodeURIComponent(key)}.json`, { limit: 0 }, signal)
}

import axios from 'axios'

/**
 * Wikidata (CC0, https://www.wikidata.org): community-maintained structured
 * data. Used for book-to-screen links until TMDB is connected in Step 7.
 * Every item links back to its Wikidata page so readers can verify it.
 */
const sparql = axios.create({
  baseURL: 'https://query.wikidata.org/sparql',
  timeout: 45000,
  headers: { Accept: 'application/sparql-results+json' },
})

export const WIKIDATA_SOURCE = { name: 'Wikidata', url: 'https://www.wikidata.org' }

const cache = new Map()

async function query(q, { signal } = {}) {
  if (cache.has(q)) return cache.get(q)
  const promise = sparql.get('', { params: { query: q, format: 'json' }, signal }).then((r) => r.data.results.bindings)
  cache.set(q, promise)
  promise.catch(() => cache.delete(q))
  return promise
}

const val = (b, k) => b[k]?.value ?? null
const qid = (uri) => uri?.split('/').pop() ?? null

/**
 * Wikidata stores dates with a precision: 9 = year, 10 = month, 11 = day.
 * We only show as much as is actually known (e.g. "2027", never "1 Jan 2027").
 */
export function formatWikidataDate(iso, precision = 11) {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  const p = Number(precision)
  if (p <= 9) return String(d.getUTCFullYear())
  if (p === 10) return new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d)
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d)
}

/**
 * Well-known films based on books that have an Open Library record
 * (so we can show the book's authentic cover). Ordered by how many
 * Wikipedia language editions cover the film.
 */
export async function getFilmAdaptations({ limit = 12, signal } = {}) {
  const rows = await query(
    `SELECT ?film (SAMPLE(?ft) AS ?title) (MIN(?y) AS ?year) (SAMPLE(?olid) AS ?olid) (SAMPLE(?bt) AS ?bookTitle)
       (GROUP_CONCAT(DISTINCT ?dn; separator=", ") AS ?directors) (SAMPLE(?sl) AS ?sitelinks)
     WHERE {
       ?film wdt:P31 wd:Q11424; wdt:P144 ?book; wikibase:sitelinks ?sl. FILTER(?sl > 40)
       ?book wdt:P648 ?olid.
       ?film rdfs:label ?ft FILTER(LANG(?ft) = "en")
       ?book rdfs:label ?bt FILTER(LANG(?bt) = "en")
       OPTIONAL { ?film wdt:P577 ?d. BIND(YEAR(?d) AS ?y) }
       OPTIONAL { ?film wdt:P57 ?dir. ?dir rdfs:label ?dn FILTER(LANG(?dn) = "en") }
     }
     GROUP BY ?film ORDER BY DESC(?sitelinks) LIMIT ${Number(limit)}`,
    { signal },
  )
  return rows.map((b) => ({
    id: qid(val(b, 'film')),
    url: val(b, 'film'),
    title: val(b, 'title'),
    type: 'Film',
    year: val(b, 'year') ? Number(val(b, 'year')) : null,
    directors: val(b, 'directors') || null,
    book: { title: val(b, 'bookTitle'), olid: val(b, 'olid') },
    source: WIKIDATA_SOURCE.name,
  }))
}

/**
 * Screen adaptations of books whose release date on Wikidata is in the future.
 * These are reported dates, not guarantees, and the UI labels them that way.
 */
export async function getUpcomingAdaptations({ limit = 12, signal } = {}) {
  const rows = await query(
    `SELECT ?item (SAMPLE(?t) AS ?title) (SAMPLE(?tn) AS ?type) (MIN(?d) AS ?date) (MAX(?pr) AS ?precision)
       (SAMPLE(?olid) AS ?olid) (SAMPLE(?bt) AS ?bookTitle)
     WHERE {
       VALUES ?ty { wd:Q11424 wd:Q5398426 wd:Q1259759 wd:Q506240 }
       ?item wdt:P31 ?ty; wdt:P144 ?book; p:P577/psv:P577 [ wikibase:timeValue ?d; wikibase:timePrecision ?pr ].
       FILTER(?d > NOW())
       ?book wdt:P648 ?olid.
       ?item rdfs:label ?t FILTER(LANG(?t) = "en")
       ?book rdfs:label ?bt FILTER(LANG(?bt) = "en")
       ?ty rdfs:label ?tn FILTER(LANG(?tn) = "en")
     }
     GROUP BY ?item ORDER BY ?date LIMIT ${Number(limit)}`,
    { signal },
  )
  return rows.map((b) => ({
    id: qid(val(b, 'item')),
    url: val(b, 'item'),
    title: val(b, 'title'),
    type: val(b, 'type'),
    releaseDate: val(b, 'date'),
    releaseLabel: formatWikidataDate(val(b, 'date'), val(b, 'precision')),
    book: { title: val(b, 'bookTitle'), olid: val(b, 'olid') },
    source: WIKIDATA_SOURCE.name,
    checkedAt: new Date().toISOString(),
  }))
}

/**
 * Screen adaptations of one book, matched through the book's Open Library
 * work id on Wikidata. Released ones first by year; undated ones last.
 */
export async function getWorkAdaptations(olid, { signal } = {}) {
  if (!/^OL\d+W$/.test(olid)) return []
  const rows = await query(
    `SELECT ?item (SAMPLE(?t) AS ?title) (SAMPLE(?tn) AS ?type) (MIN(?y) AS ?year)
       (GROUP_CONCAT(DISTINCT ?dn; separator=", ") AS ?directors)
     WHERE {
       VALUES ?ty { wd:Q11424 wd:Q5398426 wd:Q1259759 wd:Q506240 wd:Q202866 wd:Q24862 }
       ?book wdt:P648 "${olid}".
       ?item wdt:P144 ?book; wdt:P31 ?ty.
       ?item rdfs:label ?t FILTER(LANG(?t) = "en")
       ?ty rdfs:label ?tn FILTER(LANG(?tn) = "en")
       OPTIONAL { ?item wdt:P577 ?d. BIND(YEAR(?d) AS ?y) }
       OPTIONAL { ?item wdt:P57 ?dir. ?dir rdfs:label ?dn FILTER(LANG(?dn) = "en") }
     }
     GROUP BY ?item LIMIT 40`,
    { signal },
  )
  return rows
    .map((b) => ({
      id: qid(val(b, 'item')),
      url: val(b, 'item'),
      title: val(b, 'title'),
      type: val(b, 'type'),
      year: val(b, 'year') ? Number(val(b, 'year')) : null,
      directors: val(b, 'directors') || null,
      source: WIKIDATA_SOURCE.name,
    }))
    .sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999))
}

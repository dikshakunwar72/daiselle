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

/* ---------------------------------------------------------------- authors */

const QID = /^Q\d+$/
/** A SPARQL string literal: no quotes, backslashes or line breaks can escape it. */
const literal = (s) => `"${String(s).replace(/[\\"\n\r]/g, ' ').trim()}"`
const list = (s) => (s ? s.split('|').filter(Boolean) : [])

const AUTHOR_FACTS = [
  { prop: 'P19', label: 'Born in' },
  { prop: 'P20', label: 'Died in' },
  { prop: 'P27', label: 'Citizenship' },
  { prop: 'P106', label: 'Occupation' },
  { prop: 'P135', label: 'Movement' },
  { prop: 'P136', label: 'Genres' },
  { prop: 'P1412', label: 'Wrote in' },
  { prop: 'P166', label: 'Awards' },
]

/**
 * Facts about an author from Wikidata: birthplace, citizenship, awards…
 * Only facts Wikidata actually lists are returned, in a fixed order.
 */
export async function getAuthorFacts(qidValue, { signal } = {}) {
  if (!QID.test(qidValue || '')) return []
  const rows = await query(
    `SELECT ?p (GROUP_CONCAT(DISTINCT ?vl; separator="|") AS ?vals) WHERE {
       VALUES ?p { ${AUTHOR_FACTS.map((f) => `wdt:${f.prop}`).join(' ')} }
       wd:${qidValue} ?p ?v. ?v rdfs:label ?vl FILTER(LANG(?vl) = "en")
     } GROUP BY ?p`,
    { signal },
  )
  const byProp = new Map(rows.map((b) => [qid(val(b, 'p')), list(val(b, 'vals'))]))
  return AUTHOR_FACTS.filter((f) => byProp.get(f.prop)?.length).map((f) => ({ ...f, values: byProp.get(f.prop) }))
}

/* ------------------------------------------------------------- characters */

const toCharacter = (b) => ({
  id: qid(val(b, 'c')),
  url: val(b, 'c'),
  name: val(b, 'name'),
  description: val(b, 'desc'),
  // how many Wikipedia language editions have an article about them
  wikipedias: Number(val(b, 'links')) || 0,
  work: val(b, 'work') ? { title: val(b, 'work'), olid: val(b, 'olid') } : null,
  creators: list(val(b, 'creators')),
  source: WIKIDATA_SOURCE.name,
})

const CHARACTER_SELECT = `?c (SAMPLE(?cl) AS ?name) (SAMPLE(?d) AS ?desc) (MAX(?sl) AS ?links)
  (SAMPLE(?wl) AS ?work) (SAMPLE(?olid) AS ?olid) (GROUP_CONCAT(DISTINCT ?crl; separator="|") AS ?creators)`

const CHARACTER_LABELS = `?c rdfs:label ?cl FILTER(LANG(?cl) = "en")
  OPTIONAL { ?c schema:description ?d FILTER(LANG(?d) = "en") }
  OPTIONAL { ?c wdt:P170 ?cr. ?cr rdfs:label ?crl FILTER(LANG(?crl) = "en") }`

/**
 * Fictional characters from books with an Open Library record, ordered by
 * how many Wikipedia language editions write about them.
 */
export async function getFamousCharacters({ limit = 24, offset = 0, signal } = {}) {
  const rows = await query(
    `SELECT ${CHARACTER_SELECT} WHERE {
       VALUES ?type { wd:Q3658341 wd:Q15632617 wd:Q95074 }
       ?c wdt:P31 ?type; wdt:P1441 ?w; wikibase:sitelinks ?sl. FILTER(?sl > 20)
       ?w wdt:P648 ?olid. ?w rdfs:label ?wl FILTER(LANG(?wl) = "en")
       ${CHARACTER_LABELS}
     }
     GROUP BY ?c ORDER BY DESC(?links) ?c LIMIT ${Number(limit)} OFFSET ${Number(offset)}`,
    { signal },
  )
  return rows.map(toCharacter)
}

/** Fictional characters on Wikidata whose name matches a search. */
export async function searchCharacters(term, { signal } = {}) {
  if (!term.trim()) return []
  const rows = await query(
    `SELECT ${CHARACTER_SELECT} WHERE {
       SERVICE wikibase:mwapi {
         bd:serviceParam wikibase:endpoint "www.wikidata.org"; wikibase:api "EntitySearch";
           mwapi:search ${literal(term)}; mwapi:language "en"; mwapi:limit "50".
         ?c wikibase:apiOutputItem mwapi:item.
       }
       ?c wdt:P31/wdt:P279* wd:Q95074; wdt:P1441 ?w; wikibase:sitelinks ?sl.
       ?w rdfs:label ?wl FILTER(LANG(?wl) = "en")
       OPTIONAL { ?w wdt:P648 ?olid }
       ${CHARACTER_LABELS}
     }
     GROUP BY ?c ORDER BY DESC(?links) LIMIT 24`,
    { signal },
  )
  // characters only known from operas or games, with no articles, are left out
  return rows.map(toCharacter).filter((c) => c.wikipedias > 0 || c.work?.olid)
}

/** Fictional characters who appear in an author's books, most written-about first. */
export async function getAuthorCharacters(qidValue, { limit = 12, signal } = {}) {
  if (!QID.test(qidValue || '')) return []
  const rows = await query(
    `SELECT ?c (SAMPLE(?cl) AS ?name) (SAMPLE(?d) AS ?desc) (MAX(?sl) AS ?links) (SAMPLE(?wl) AS ?work) WHERE {
       { ?c wdt:P170 wd:${qidValue} } UNION { ?c wdt:P1441 ?w0. ?w0 wdt:P50 wd:${qidValue} }
       ?c wdt:P31/wdt:P279* wd:Q95074; wikibase:sitelinks ?sl.
       ?c rdfs:label ?cl FILTER(LANG(?cl) = "en")
       OPTIONAL { ?c schema:description ?d FILTER(LANG(?d) = "en") }
       OPTIONAL { ?c wdt:P1441 ?w. ?w wdt:P50 wd:${qidValue}. ?w rdfs:label ?wl FILTER(LANG(?wl) = "en") }
     }
     GROUP BY ?c ORDER BY DESC(?links) ?c LIMIT ${Number(limit)}`,
    { signal },
  )
  return rows.map(toCharacter)
}

/** "Special:FilePath/Anne%20of%20Avonlea.jpg" → readable caption and file page. */
function commonsImage(uri) {
  if (!uri) return null
  const file = decodeURIComponent(uri.split('/').pop())
  return {
    src: `${uri.replace(/^http:/, 'https:')}?width=640`,
    caption: file.replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' '),
    page: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}`,
  }
}

/**
 * One fictional character's Wikidata record: description, creators, the
 * works they appear in, their story world and who played them.
 * Pass { id } for an exact item, or { name } to match an English label
 * (the caller must check the match is the right character).
 */
export async function getCharacter({ id, name }, { signal } = {}) {
  if (id && !QID.test(id)) return []
  const subject = id ? `BIND(wd:${id} AS ?c)` : `?c rdfs:label ${literal(name)}@en.`
  const rows = await query(
    `SELECT ?c (SAMPLE(?cl) AS ?name) (SAMPLE(?d) AS ?desc) (MAX(?sl) AS ?links) (SAMPLE(?img) AS ?image)
       (GROUP_CONCAT(DISTINCT ?crl; separator="|") AS ?creators)
       (GROUP_CONCAT(DISTINCT CONCAT(?wl, "~", COALESCE(?olid, "")); separator="|") AS ?works)
       (GROUP_CONCAT(DISTINCT ?ul; separator="|") AS ?universe)
       (GROUP_CONCAT(DISTINCT ?pl; separator="|") AS ?portrayed)
     WHERE {
       ${subject}
       ?c wdt:P31/wdt:P279* wd:Q95074; wikibase:sitelinks ?sl.
       ?c rdfs:label ?cl FILTER(LANG(?cl) = "en")
       OPTIONAL { ?c schema:description ?d FILTER(LANG(?d) = "en") }
       OPTIONAL { ?c wdt:P18 ?img }
       OPTIONAL { ?c wdt:P170 ?cr. ?cr rdfs:label ?crl FILTER(LANG(?crl) = "en") }
       OPTIONAL { ?c wdt:P1441 ?w. ?w rdfs:label ?wl FILTER(LANG(?wl) = "en") OPTIONAL { ?w wdt:P648 ?olid } }
       OPTIONAL { ?c wdt:P1080 ?u. ?u rdfs:label ?ul FILTER(LANG(?ul) = "en") }
       OPTIONAL { ?c wdt:P175 ?pf. ?pf rdfs:label ?pl FILTER(LANG(?pl) = "en") }
     }
     GROUP BY ?c ORDER BY DESC(?links) LIMIT 5`,
    { signal },
  )
  return rows.map((b) => {
    // works with an Open Library id first; one entry per title
    const seen = new Set()
    const works = list(val(b, 'works'))
      .map((w) => {
        const [title, olid] = w.split('~')
        return { title, olid: olid || null }
      })
      .sort((a, b2) => Number(Boolean(b2.olid)) - Number(Boolean(a.olid)))
      .filter((w) => {
        const k = w.title.toLowerCase()
        if (!w.title || seen.has(k)) return false
        seen.add(k)
        return true
      })
    return {
      id: qid(val(b, 'c')),
      url: val(b, 'c'),
      name: val(b, 'name'),
      description: val(b, 'desc'),
      wikipedias: Number(val(b, 'links')) || 0,
      image: commonsImage(val(b, 'image')),
      creators: list(val(b, 'creators')),
      works,
      universe: list(val(b, 'universe')),
      portrayedBy: list(val(b, 'portrayed')),
      source: WIKIDATA_SOURCE.name,
    }
  })
}

/* ------------------------------------------------------------- world map */

/**
 * The best-known books from one country of origin (Wikidata P495), found by
 * its ISO 3166-1 numeric code, that also have an Open Library work id.
 * Encyclopedias and dictionaries are left out.
 */
export async function getCountryBooks(isoNumeric, { limit = 12, signal } = {}) {
  if (!/^\d{3}$/.test(isoNumeric || '')) return []
  const rows = await query(
    `SELECT ?w (SAMPLE(?wl) AS ?title) (SAMPLE(?olid) AS ?olid) (MAX(?sl) AS ?links) (SAMPLE(?al) AS ?author) (MIN(?y) AS ?year) WHERE {
       ?c wdt:P299 "${isoNumeric}".
       ?w wdt:P495 ?c; wdt:P648 ?olid; wikibase:sitelinks ?sl. FILTER(STRENDS(?olid, "W"))
       MINUS { ?w wdt:P31 wd:Q5292 } MINUS { ?w wdt:P31 wd:Q23622 }
       ?w rdfs:label ?wl FILTER(LANG(?wl) = "en")
       OPTIONAL { ?w wdt:P50 ?a. ?a rdfs:label ?al FILTER(LANG(?al) = "en") }
       OPTIONAL { ?w wdt:P577 ?d. BIND(YEAR(?d) AS ?y) }
     } GROUP BY ?w ORDER BY DESC(?links) LIMIT ${Number(limit)}`,
    { signal },
  )
  return rows.map((b) => ({
    id: qid(val(b, 'w')),
    url: val(b, 'w'),
    title: val(b, 'title'),
    olid: val(b, 'olid'),
    author: val(b, 'author'),
    year: val(b, 'year') ? Number(val(b, 'year')) : null,
    wikipedias: Number(val(b, 'links')) || 0,
  }))
}

/* ------------------------------------------------------------ adaptations */

/**
 * Everything Wikidata lists for one film or series based on a book: when it
 * came out, who made it and acted in it, where it is from, what it won, and
 * the books it adapts (with their Open Library ids).
 */
export async function getAdaptation(id, { signal } = {}) {
  if (!QID.test(id || '')) return null
  const LISTS = { P57: 'directors', P58: 'writers', P161: 'cast', P495: 'countries', P364: 'languages', P136: 'genres', P166: 'awards' }
  const [rows, listRows] = await Promise.all([
    query(
      `SELECT (SAMPLE(?t) AS ?title) (SAMPLE(?desc) AS ?description) (SAMPLE(?tn) AS ?kind) (MIN(?d) AS ?date) (MAX(?pr) AS ?precision)
         (SAMPLE(?rt) AS ?runtime) (SAMPLE(?sl) AS ?links) (SAMPLE(?tm) AS ?tmdb) (SAMPLE(?tv) AS ?tmdbTv) (SAMPLE(?imdb) AS ?imdbId)
         (GROUP_CONCAT(DISTINCT CONCAT(?bt, "~", COALESCE(?olid, ""), "~", COALESCE(?ba, "")); separator="|") AS ?books)
       WHERE {
         wd:${id} rdfs:label ?t FILTER(LANG(?t) = "en")
         wd:${id} wikibase:sitelinks ?sl.
         OPTIONAL { wd:${id} schema:description ?desc FILTER(LANG(?desc) = "en") }
         OPTIONAL { wd:${id} wdt:P31 ?ty. ?ty rdfs:label ?tn FILTER(LANG(?tn) = "en") }
         OPTIONAL { wd:${id} p:P577/psv:P577 [ wikibase:timeValue ?d; wikibase:timePrecision ?pr ] }
         OPTIONAL { wd:${id} wdt:P2047 ?rt }
         OPTIONAL { wd:${id} wdt:P4947 ?tm } OPTIONAL { wd:${id} wdt:P4983 ?tv } OPTIONAL { wd:${id} wdt:P345 ?imdb }
         OPTIONAL {
           wd:${id} wdt:P144 ?b. ?b rdfs:label ?bt FILTER(LANG(?bt) = "en")
           OPTIONAL { ?b wdt:P648 ?olid }
           OPTIONAL { ?b wdt:P50 ?ba0. ?ba0 rdfs:label ?ba FILTER(LANG(?ba) = "en") }
         }
       }`,
      { signal },
    ),
    // people, places and awards: one row per property, so lists don't multiply each other
    query(
      `SELECT ?p (GROUP_CONCAT(DISTINCT ?vl; separator="|") AS ?vals) WHERE {
         VALUES ?p { ${Object.keys(LISTS).map((k) => `wdt:${k}`).join(' ')} }
         wd:${id} ?p ?v. ?v rdfs:label ?vl FILTER(LANG(?vl) = "en")
       } GROUP BY ?p`,
      { signal },
    ),
  ])
  const b = rows[0]
  if (!b || !val(b, 'title')) return null
  const lists = Object.fromEntries(Object.values(LISTS).map((k) => [k, []]))
  for (const r of listRows) lists[LISTS[qid(val(r, 'p'))]] = list(val(r, 'vals'))
  const tmdbId = val(b, 'tmdb') || val(b, 'tmdbTv')
  const seen = new Set()
  return {
    id,
    url: `https://www.wikidata.org/wiki/${id}`,
    title: val(b, 'title'),
    description: val(b, 'description'),
    kind: val(b, 'kind'),
    releaseDate: val(b, 'date'),
    releaseLabel: formatWikidataDate(val(b, 'date'), val(b, 'precision')),
    year: val(b, 'date') ? new Date(val(b, 'date')).getUTCFullYear() : null,
    runtime: val(b, 'runtime') ? Math.round(Number(val(b, 'runtime'))) : null,
    wikipedias: Number(val(b, 'links')) || 0,
    tmdb: tmdbId ? { type: val(b, 'tmdb') ? 'movie' : 'tv', id: tmdbId } : null,
    imdb: val(b, 'imdbId'),
    ...lists,
    // one entry per book, preferring the row that carries an Open Library id
    books: list(val(b, 'books'))
      .map((s) => {
        const [title, olid, author] = s.split('~')
        return { title, olid: olid || null, author: author || null }
      })
      .sort((x, y) => Number(Boolean(y.olid)) - Number(Boolean(x.olid)))
      .filter((bk) => (seen.has(bk.title) ? false : seen.add(bk.title))),
    source: WIKIDATA_SOURCE.name,
  }
}

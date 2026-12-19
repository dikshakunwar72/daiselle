import { coverUrl, getWorksByKeys } from '@/services/openLibrary'

/**
 * The adaptations snapshot (Wikidata, see public/data/adaptations.json) is a
 * plain data file, fetched only on the adaptation pages and search, so the
 * rest of the site stays light and browsers can cache it on its own.
 */
let loading = null
export function loadAdaptations() {
  loading ||= fetch('/data/adaptations.json')
    .then((r) => {
      if (!r.ok) throw new Error(`Adaptations list unavailable (${r.status})`)
      return r.json()
    })
    .then((data) => ({ ...data, adaptations: data.adaptations.filter((a) => a.title && a.book?.olid) }))
  loading.catch(() => {
    loading = null // let the next visit try again
  })
  return loading
}

/** Filter chips: each groups one or more Wikidata kinds. */
export const KINDS = [
  { value: 'all', label: 'Everything', kinds: null },
  { value: 'film', label: 'Films', kinds: ['Film'] },
  { value: 'series', label: 'Series & miniseries', kinds: ['TV series', 'Miniseries'] },
  { value: 'animated', label: 'Animated', kinds: ['Animated film'] },
  { value: 'tv-film', label: 'TV films', kinds: ['TV film'] },
  { value: 'short', label: 'Short films', kinds: ['Short film'] },
]

export const SORTS = [
  { value: 'known', label: 'Best known' },
  { value: 'new', label: 'Newest first' },
  { value: 'old', label: 'Oldest first' },
]

export const decadeOf = (year) => (year ? Math.floor(year / 10) * 10 : null)

const norm = (s) => (s || '').toLocaleLowerCase('en').normalize('NFD').replace(/\p{Diacritic}/gu, '')

/** Apply the browse filters to the snapshot. */
export function filterAdaptations(list, { q, kind, decade, sort }) {
  const group = KINDS.find((k) => k.value === kind)?.kinds
  const needle = norm(q).trim()
  const out = list.filter(
    (a) =>
      (!group || group.includes(a.kind)) &&
      (!decade || decadeOf(a.year) === decade) &&
      (!needle || [a.title, a.book.title, a.book.author, ...a.directors].some((v) => norm(v).includes(needle))),
  )
  const byYear = (dir) => (a, b) => ((a.year ?? (dir > 0 ? 9999 : 0)) - (b.year ?? (dir > 0 ? 9999 : 0))) * dir
  return out.sort(sort === 'new' ? byYear(-1) : sort === 'old' ? byYear(1) : (a, b) => b.wikipedias - a.wikipedias)
}

/** Books with the most screen adaptations in the snapshot. */
export function mostAdaptedBooks(list, limit = 8) {
  const byBook = new Map()
  for (const a of list) {
    const e = byBook.get(a.book.olid) || { ...a.book, adaptations: [] }
    e.adaptations.push(a)
    byBook.set(a.book.olid, e)
  }
  return [...byBook.values()].sort((a, b) => b.adaptations.length - a.adaptations.length).slice(0, limit)
}

/** Cover images for the source books (Open Library), keyed by Open Library id. */
export async function coversFor(olids, opts) {
  const ids = [...new Set(olids.filter(Boolean))]
  const works = await getWorksByKeys(ids.filter((id) => id.endsWith('W')), opts).catch(() => [])
  const byId = new Map(works.map((w) => [w.id, coverUrl({ coverId: w.coverId })]))
  for (const id of ids) if (id.endsWith('M')) byId.set(id, coverUrl({ olid: id }))
  return byId
}

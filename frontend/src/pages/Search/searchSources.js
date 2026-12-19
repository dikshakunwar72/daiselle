import { BIOGRAPHIES_PAGE, COLLECTION_PAGES, GENRE_PAGES, MOTIVATION_PAGE } from '@/pages/Subjects/subjectPages'

/* ------------------------------------------------------------------ ISBN */

/** "978-0-14-143951-8" → "9780141439518", or null when it isn't an ISBN. */
export function asIsbn(q = '') {
  const s = q.replace(/[\s-]/g, '').toUpperCase()
  return /^(\d{9}[\dX]|\d{13})$/.test(s) ? s : null
}

/** What to send to Open Library's search for a reader's words. */
export const bookQuery = (q) => (asIsbn(q) ? `isbn:${asIsbn(q)}` : q)

/* ------------------------------------------------------------ site pages */

const PLACES = [
  ...GENRE_PAGES.map((g) => ({ label: g.label, to: `/genres/${g.slug}`, kind: 'Genre', words: g.key })),
  ...COLLECTION_PAGES.map((c) => ({ label: c.label, to: `/collections/${c.slug}`, kind: 'Collection', words: c.key })),
  { label: 'Biographies', to: '/biographies', kind: 'Section', words: BIOGRAPHIES_PAGE.key + ' memoir life story' },
  { label: 'Motivation & growth', to: '/motivation', kind: 'Section', words: MOTIVATION_PAGE.key + ' habits self improvement' },
  { label: 'Book-to-screen adaptations', to: '/adaptations', kind: 'Section', words: 'film movie series tv screen' },
  { label: 'Upcoming adaptations', to: '/adaptations/upcoming', kind: 'Section', words: 'film movie coming soon release' },
  { label: 'Book vs. screen', to: '/adaptations/compare', kind: 'Section', words: 'compare film movie' },
  { label: 'Literary world map', to: '/world-map', kind: 'Section', words: 'country countries world map nations' },
  { label: 'Authors', to: '/authors', kind: 'Section', words: 'writers novelists poets' },
  { label: 'Characters', to: '/characters', kind: 'Section', words: 'heroes villains fictional people' },
  { label: 'Mood finder', to: '/discover/mood', kind: 'Section', words: 'mood feeling' },
  { label: 'Reading Journal', to: '/journal', kind: 'Your garden', words: 'shelf shelves progress diary' },
  { label: 'Saved quotes', to: '/journal/quotes', kind: 'Your garden', words: 'quote quotes lines' },
  { label: 'Reading goals', to: '/journal/goals', kind: 'Your garden', words: 'goal challenge' },
  { label: 'Favorites', to: '/favorites', kind: 'Your garden', words: 'favourite liked hearts' },
]

const norm = (s = '') => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[_&]/g, ' ')

/** DAISELLE sections whose name (or a close word) matches every word typed. */
export function matchPlaces(q, limit = 6) {
  const words = norm(q).split(/\s+/).filter((w) => w.length > 1)
  if (!words.length) return []
  const scored = []
  for (const p of PLACES) {
    const label = norm(p.label)
    const all = `${label} ${norm(p.words)}`
    if (!words.every((w) => all.includes(w))) continue
    scored.push({ ...p, score: words.every((w) => label.includes(w)) ? 0 : 1 })
  }
  return scored.sort((a, b) => a.score - b.score).slice(0, limit)
}

/* -------------------------------------------------------- recent searches */

const RECENT_KEY = 'daiselle-recent-searches'

export function recentSearches() {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY)) || []
  } catch {
    return []
  }
}

export function rememberSearch(q) {
  const query = q.trim()
  if (!query) return
  const next = [query, ...recentSearches().filter((x) => x.toLowerCase() !== query.toLowerCase())].slice(0, 8)
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next))
  } catch {
    /* storage blocked */
  }
}

export function clearRecentSearches() {
  localStorage.removeItem(RECENT_KEY)
}

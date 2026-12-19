/**
 * Discover filters, each mapped to a real Open Library search. Every subject
 * below was checked to return results on Open Library.
 */

export const GENRES = [
  { slug: 'romance', label: 'Romance', subject: 'Romance' },
  { slug: 'fantasy', label: 'Fantasy', subject: 'Fantasy fiction' },
  { slug: 'mystery', label: 'Mystery & Thriller', subject: 'Detective and mystery stories' },
  { slug: 'science-fiction', label: 'Science Fiction', subject: 'Science fiction' },
  { slug: 'horror', label: 'Horror', subject: 'Horror' },
  { slug: 'adventure', label: 'Adventure', subject: 'Adventure stories' },
  { slug: 'poetry', label: 'Poetry', subject: 'Poetry' },
  { slug: 'history', label: 'History', subject: 'History' },
  { slug: 'philosophy', label: 'Philosophy', subject: 'Philosophy' },
  { slug: 'manga', label: 'Manga & Comics', subject: 'Manga' },
  { slug: 'children', label: "Children's & YA", subject: 'Juvenile fiction' },
  { slug: 'biography', label: 'Biography', subject: 'Biography' },
  { slug: 'classics', label: 'Classics', subject: 'Classic Literature' },
]

/** How you feel → the shelves that tend to answer it. */
export const MOODS = [
  { slug: 'cozy', label: 'Cozy', flower: 'daisy', subject: 'Cozy mysteries' },
  { slug: 'funny', label: 'Ready to laugh', flower: 'sunflower', subject: 'Humorous fiction' },
  { slug: 'romantic', label: 'Romantic', flower: 'tulip', subject: 'Love stories' },
  { slug: 'adventurous', label: 'Adventurous', flower: 'sunflower', subject: 'Adventure stories' },
  { slug: 'dreamy', label: 'Dreamy', flower: 'lavender', subject: 'Fantasy fiction' },
  { slug: 'on-edge', label: 'On the edge', flower: 'lily', subject: 'Suspense' },
  { slug: 'growing-up', label: 'Growing up', flower: 'daisy', subject: 'Coming of age' },
  { slug: 'healing', label: 'Healing', flower: 'lily', subject: 'Grief' },
  { slug: 'hopeful', label: 'Hopeful', flower: 'sunflower', subject: 'Hope' },
  { slug: 'thoughtful', label: 'Thoughtful', flower: 'lavender', subject: 'Philosophy' },
  { slug: 'motivated', label: 'Motivated', flower: 'sunflower', subject: 'Self-help' },
  { slug: 'warm-hearted', label: 'Warm-hearted', flower: 'tulip', subject: 'Friendship' },
]

/** Special shelves, also reached from the navigation menus. */
export const SHELVES = [
  { slug: 'translated', label: 'Translated into English', query: 'subject:"Translations into English"' },
  {
    slug: 'awards',
    label: 'Award winners',
    query: 'subject:("Prize winners" OR "Newbery Medal" OR "Pulitzer Prize" OR "Booker Prize" OR "Hugo Award" OR "Caldecott Medal")',
  },
  { slug: 'adapted', label: 'Adapted for screen', query: 'subject:"Film adaptations"' },
  { slug: 'hidden-gems', label: 'Hidden gems', query: 'ratings_count:[10 TO 80]', sort: 'rating', note: 'Highly rated books with fewer ratings on Open Library.' },
]

export const SORTS = [
  { value: 'relevance', label: 'Best match', needsQuery: true },
  { value: 'popular', label: 'Most read', ol: 'readinglog' },
  { value: 'trending', label: 'Trending now', ol: 'trending_score_hourly_sum' },
  { value: 'rating', label: 'Highest rated', ol: 'rating' },
  { value: 'recent', label: 'Recently published', ol: 'readinglog' },
]

export const PAGE_SIZE = 24
const RECENT_YEARS = 3

/*
 * Sorting all of Open Library (40+ million works) takes it 4 to 11 seconds.
 * When nothing narrows the search, Discover browses only books that readers
 * actually shelve or rate. The top results are the same, and it answers in
 * about a second. The heading says which books are being browsed.
 */
export const BROWSE_MIN_READERS = 100
export const BROWSE_MIN_RATINGS = 25

/** True when no search word, genre, mood, subject or shelf narrows the results. */
export const isBrowseAll = (state) => !(state.q || state.genre || state.mood || state.subject || state.shelf)

/** Read Discover's state from the URL. Old links (?filter=, ?collection=) still work. */
export function readParams(sp) {
  const genre = GENRES.find((g) => g.slug === sp.get('genre')) || null
  const mood = MOODS.find((m) => m.slug === sp.get('mood')) || null
  const shelf = SHELVES.find((s) => s.slug === (sp.get('shelf') || sp.get('filter') || sp.get('collection'))) || null
  const q = (sp.get('q') || '').trim()
  const sortParam = sp.get('sort')
  const sort =
    SORTS.find((s) => s.value === sortParam && (!s.needsQuery || q))?.value ||
    shelf?.sort ||
    (q ? 'relevance' : 'popular')
  const year = (v) => (/^-?\d{1,4}$/.test(v || '') ? Number(v) : null)
  return {
    q,
    genre,
    mood,
    shelf,
    subject: (sp.get('subject') || '').trim() || null,
    lang: sp.get('lang') || '',
    from: year(sp.get('from')),
    to: year(sp.get('to')),
    sort,
    page: Math.max(1, Number.parseInt(sp.get('page'), 10) || 1),
    seriesRequested: sp.get('view') === 'series',
  }
}

const quote = (s) => `"${s.replace(/"/g, '')}"`

/** Turn Discover's state into Open Library search params. */
export function toSearchParams(state) {
  const parts = []
  if (state.q) parts.push(state.q)
  if (state.genre) parts.push(`subject:${quote(state.genre.subject)}`)
  if (state.mood) parts.push(`subject:${quote(state.mood.subject)}`)
  if (state.subject) parts.push(`subject:${quote(state.subject)}`)
  if (state.shelf) parts.push(state.shelf.query)

  let { from, to } = state
  if (state.sort === 'recent' && from == null) from = new Date().getFullYear() - RECENT_YEARS
  if (from != null || to != null) parts.push(`first_publish_year:[${from ?? '*'} TO ${to ?? '*'}]`)

  if (isBrowseAll(state))
    parts.push(state.sort === 'rating' ? `ratings_count:[${BROWSE_MIN_RATINGS} TO *]` : `readinglog_count:[${BROWSE_MIN_READERS} TO *]`)

  const sort = SORTS.find((s) => s.value === state.sort)
  const params = {
    q: parts.length ? parts.join(' ') : '*:*',
    limit: PAGE_SIZE,
    page: state.page,
  }
  if (sort?.ol) params.sort = sort.ol
  if (state.lang) params.language = state.lang
  return params
}

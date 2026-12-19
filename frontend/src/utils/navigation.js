/**
 * Single source of truth for DAISELLE's navigation.
 * Used by the desktop navbar, the mobile drawer and the footer.
 */

export const GENRE_LINKS = [
  { label: 'Romance', to: '/genres/romance', tone: 'tulip' },
  { label: 'Fantasy', to: '/genres/fantasy', tone: 'lavender' },
  { label: 'Mystery & Thriller', to: '/genres/mystery', tone: 'sage' },
  { label: 'Horror', to: '/genres/horror', tone: 'plum' },
  { label: 'Science Fiction', to: '/genres/science-fiction', tone: 'mint' },
  { label: 'Adventure', to: '/genres/adventure', tone: 'sunflower' },
  { label: 'Poetry', to: '/genres/poetry', tone: 'peach' },
  { label: 'History', to: '/genres/history', tone: 'butter' },
  { label: 'Philosophy', to: '/genres/philosophy', tone: 'lavender' },
  { label: 'Manga & Comics', to: '/genres/manga', tone: 'tulip' },
  { label: "Children's & YA", to: '/genres/children', tone: 'butter' },
  { label: 'Biography', to: '/biographies', tone: 'sage' },
]

export const NAV_ITEMS = [
  { key: 'home', label: 'Home', to: '/' },
  {
    key: 'discover',
    label: 'Discover',
    to: '/discover',
    mega: true,
    match: ['/discover', '/biographies', '/motivation', '/collections', '/world-map'],
    groups: [
      {
        title: 'Explore',
        links: [
          { label: 'Discover books', to: '/discover', note: 'Search, filter and wander' },
          { label: 'Trending now', to: '/discover?sort=trending' },
          { label: 'Popular around the world', to: '/discover?sort=popular' },
          { label: 'Recently added', to: '/discover?sort=recent' },
          { label: 'Hidden literary gems', to: '/discover?collection=hidden-gems' },
        ],
      },
      {
        title: 'Real lives & growth',
        links: [
          { label: 'Biographies & memoirs', to: '/biographies', note: 'Extraordinary real lives' },
          { label: 'Motivation & personal growth', to: '/motivation', note: 'Books for your next chapter' },
        ],
      },
      {
        title: 'Wander differently',
        links: [
          { label: 'Curated collections', to: '/collections' },
          { label: 'Literary world map', to: '/world-map', note: 'Browse by country & language' },
          { label: 'Bloom mood finder', to: '/discover/mood', note: 'Pick a feeling, find a book' },
        ],
      },
    ],
  },
  {
    key: 'books',
    label: 'Books',
    to: '/books',
    match: ['/books'],
    groups: [
      {
        title: 'Books',
        links: [
          { label: 'All books', to: '/books' },
          { label: 'Series & reading order', to: '/books?view=series' },
          { label: 'Award winners', to: '/books?filter=awards' },
          { label: 'Translated literature', to: '/books?filter=translated' },
          { label: 'Books with adaptations', to: '/books?filter=adapted' },
        ],
      },
    ],
  },
  { key: 'authors', label: 'Authors', to: '/authors' },
  { key: 'characters', label: 'Characters', to: '/characters' },
  {
    key: 'genres',
    label: 'Genres',
    to: '/genres',
    mega: true,
    match: ['/genres'],
    genres: true,
  },
  {
    key: 'adaptations',
    label: 'Adaptations',
    to: '/adaptations',
    match: ['/adaptations'],
    groups: [
      {
        title: 'Book to screen',
        links: [
          { label: 'Movies & TV adaptations', to: '/adaptations' },
          { label: 'Upcoming adaptations', to: '/adaptations/upcoming' },
          { label: 'Book vs. screen', to: '/adaptations/compare' },
        ],
      },
    ],
  },
  {
    key: 'journal',
    label: 'Reading Journal',
    to: '/journal',
    match: ['/journal', '/favorites'],
    groups: [
      {
        title: 'Your garden',
        links: [
          { label: 'Journal dashboard', to: '/journal' },
          { label: 'Favorites', to: '/favorites' },
          { label: 'Saved quotes', to: '/journal/quotes' },
          { label: 'Reading goals', to: '/journal/goals' },
        ],
      },
    ],
  },
]

export const FOOTER_COLUMNS = [
  {
    title: 'Explore',
    links: [
      { label: 'Discover', to: '/discover' },
      { label: 'Books', to: '/books' },
      { label: 'Authors', to: '/authors' },
      { label: 'Characters', to: '/characters' },
      { label: 'Adaptations', to: '/adaptations' },
      { label: 'Reading Journal', to: '/journal' },
    ],
  },
  {
    title: 'Discover by',
    links: [
      { label: 'Genres', to: '/genres' },
      { label: 'Biographies', to: '/biographies' },
      { label: 'Motivation & growth', to: '/motivation' },
      { label: 'Collections', to: '/collections' },
      { label: 'World map', to: '/world-map' },
      { label: 'Upcoming adaptations', to: '/adaptations/upcoming' },
    ],
  },
  {
    title: 'DAISELLE',
    links: [
      { label: 'About', to: '/about' },
      { label: 'Contact', to: '/contact' },
      { label: 'Privacy policy', to: '/privacy' },
      { label: 'Terms of use', to: '/terms' },
      { label: 'Design system', to: '/design-system' },
    ],
  },
]

export const PROJECT_REPO = 'https://github.com/dikshakunwar72/daiselle'

/** Is a nav item active for the current pathname? */
export function isItemActive(item, pathname) {
  if (item.to === '/') return pathname === '/'
  const bases = item.match || [item.to]
  return bases.some((b) => pathname === b || pathname.startsWith(`${b}/`))
}

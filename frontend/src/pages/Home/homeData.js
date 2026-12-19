/**
 * Editorial choices for the homepage. These are DAISELLE's picks (which
 * regions, authors, characters and collections to feature); every fact
 * shown about them (titles, covers, years, ratings, bios) is fetched live
 * from the named source.
 */

/** Celebrated works from around the world (Open Library work ids, verified). */
export const WORLD_REGIONS = [
  {
    key: 'south-asia',
    label: 'South Asia',
    intro: 'Monsoon epics, village parables and songs offered to the divine.',
    flower: 'sunflower',
    works: ['OL1052133W', 'OL1057183W', 'OL308575W', 'OL10498373W', 'OL457179W', 'OL11930W'],
  },
  {
    key: 'japan',
    label: 'Japan',
    intro: 'Quiet rooms, snowy stations and cafés where time folds.',
    flower: 'lily',
    works: ['OL2625457W', 'OL2625431W', 'OL2045111W', 'OL2637599W', 'OL19744024W', 'OL20832477W'],
  },
  {
    key: 'latin-america',
    label: 'Latin America',
    intro: 'Where the magical and the everyday share the same kitchen table.',
    flower: 'tulip',
    works: ['OL274505W', 'OL274518W', 'OL1905255W', 'OL110971W', 'OL796465W', 'OL1731119W'],
  },
  {
    key: 'africa',
    label: 'Africa',
    intro: 'Stories of home, history and the courage to tell them.',
    flower: 'sunflower',
    works: ['OL891786W', 'OL5731542W', 'OL5731538W', 'OL10245W', 'OL17661158W', 'OL4672081W'],
  },
  {
    key: 'russia',
    label: 'Russia',
    intro: 'Long winters, longer novels and the deepest questions of the soul.',
    flower: 'lavender',
    works: ['OL166894W', 'OL267096W', 'OL676009W', 'OL10432709W', 'OL267171W', 'OL258301W'],
  },
  {
    key: 'france',
    label: 'France',
    intro: 'Revolutions, revenge, absurd suns and a prince from a tiny planet.',
    flower: 'daisy',
    works: ['OL36287W', 'OL1063588W', 'OL1230613W', 'OL10263W', 'OL893707W', 'OL102389W'],
  },
  {
    key: 'korea',
    label: 'Korea',
    intro: 'Unflinching, tender stories that changed how the world reads Korea.',
    flower: 'tulip',
    works: ['OL17334243W', 'OL20670294W', 'OL15702773W', 'OL17764836W', 'OL20171665W'],
  },
]

/** Authors to spotlight (Open Library ids with a real bio and photo). Rotates daily. */
export const SPOTLIGHT_AUTHORS = ['OL1393502A', 'OL1770A', 'OL21594A', 'OL27363A', 'OL31120A', 'OL19450A']

/** Fictional characters Open Library tags in its catalogue. Rotates daily. */
export const SPOTLIGHT_CHARACTERS = [
  { name: 'Elizabeth Bennet', flower: 'tulip' },
  { name: 'Hercule Poirot', flower: 'lavender' },
  { name: 'Anne Shirley', flower: 'daisy' },
  { name: 'Don Quixote', flower: 'sunflower' },
  { name: 'Jane Eyre', flower: 'lily' },
  { name: 'Frodo Baggins', flower: 'daisy' },
  { name: 'Jay Gatsby', flower: 'sunflower' },
  { name: 'Hermione Granger', flower: 'lavender' },
]

/** Curated collections, each backed by a real Open Library subject. */
export const COLLECTIONS = [
  { key: 'gothic', title: 'Gothic & Ghostly', blurb: 'Candlelit corridors, haunted hearts and storms on the moor.', subject: 'gothic_fiction', tone: 'plum' },
  { key: 'translation', title: 'Read the World in Translation', blurb: 'Masterpieces that crossed a language to find you.', subject: 'translations_into_english', tone: 'sage' },
  { key: 'magical-realism', title: 'Magic in the Everyday', blurb: 'Where coffee cups hold time and ghosts set the table.', subject: 'magical_realism', tone: 'lavender' },
  { key: 'dystopia', title: 'Dystopian Dreams & Warnings', blurb: 'Futures imagined so that we might choose better ones.', subject: 'dystopias', tone: 'peach' },
  { key: 'classics', title: 'Classics Worth the Hype', blurb: 'The books everyone quotes, and for good reason.', subject: 'classic_literature', tone: 'butter' },
  { key: 'feminism', title: 'Writing Women Free', blurb: 'Voices that refused to be quiet, and changed the shelves forever.', subject: 'feminism', tone: 'tulip' },
]

/** Genre tiles: navigation only, no data claims. */
export const GENRE_TILES = [
  { label: 'Romance', to: '/genres/romance', flower: 'tulip', tone: 'tulip', line: 'Some stories make the heart believe in a little more magic.', span: 'md:col-span-2 md:row-span-2' },
  { label: 'Fantasy', to: '/genres/fantasy', flower: 'lavender', tone: 'lavender', line: "Reality has its limits. Stories don't." },
  { label: 'Mystery & Thriller', to: '/genres/mystery', flower: 'lily', tone: 'sage', line: 'Every page holds a clue.' },
  { label: 'Science Fiction', to: '/genres/science-fiction', flower: 'daisy', tone: 'mint', line: 'Another story waits beyond the stars.' },
  { label: 'Horror', to: '/genres/horror', flower: 'lavender', tone: 'plum', line: 'Not meant to let you sleep peacefully.' },
  { label: 'Poetry', to: '/genres/poetry', flower: 'lily', tone: 'peach', line: 'Truths too delicate for prose.', span: 'md:col-span-2' },
  { label: 'Adventure', to: '/genres/adventure', flower: 'sunflower', tone: 'sunflower', line: 'Begins where curiosity takes you.' },
  { label: 'Manga & Comics', to: '/genres/manga', flower: 'tulip', tone: 'butter', line: 'Whole worlds in every panel.' },
]

/** Languages & countries to browse: navigation only. */
export const LANGUAGES = [
  { label: 'English', code: 'eng' },
  { label: 'Español', code: 'spa' },
  { label: 'Français', code: 'fre' },
  { label: 'Deutsch', code: 'ger' },
  { label: 'Русский', code: 'rus' },
  { label: '日本語', code: 'jpn' },
  { label: '한국어', code: 'kor' },
  { label: 'हिन्दी', code: 'hin' },
  { label: 'العربية', code: 'ara' },
  { label: 'Português', code: 'por' },
  { label: 'Italiano', code: 'ita' },
  { label: '中文', code: 'chi' },
  { label: 'বাংলা', code: 'ben' },
  { label: 'Türkçe', code: 'tur' },
  { label: 'Kiswahili', code: 'swa' },
  { label: 'Polski', code: 'pol' },
]

/** Pick today's item from a list, so spotlights change daily but stay stable within a day. */
export function todaysIndex(length) {
  const now = new Date()
  const start = Date.UTC(now.getUTCFullYear(), 0, 0)
  const day = Math.floor((Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - start) / 86400000)
  return day % length
}

/**
 * Editorial filter for homepage features only. These works stay fully
 * searchable in the catalogue; we simply don't feature them.
 */
const NOT_FEATURED_AUTHORS = new Set(['Adolf Hitler'])
export const isFeatureable = (book) => !book.authors?.some((a) => NOT_FEATURED_AUTHORS.has(a))

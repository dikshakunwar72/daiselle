import { COLLECTIONS } from '@/pages/Home/homeData'
import { GENRE_MESSAGES, PAGE_MESSAGES } from '@/utils/literaryMessages'

/**
 * Every subject page is backed by a real Open Library subject key
 * (openlibrary.org/subjects/<key>). Work counts, authors, languages and
 * history all come from that subject, never from us.
 *
 * themes: optional hand-picked shelves, each a real Open Library query.
 * Without them, a page offers the subject's own related subjects.
 */

export const GENRE_PAGES = [
  { slug: 'romance', label: 'Romance', key: 'romance', flower: 'tulip', tone: 'tulip' },
  { slug: 'fantasy', label: 'Fantasy', key: 'fantasy', flower: 'lavender', tone: 'lavender' },
  { slug: 'mystery', label: 'Mystery & Thriller', key: 'mystery_and_detective_stories', flower: 'lily', tone: 'sage' },
  { slug: 'science-fiction', label: 'Science Fiction', key: 'science_fiction', flower: 'daisy', tone: 'mint' },
  { slug: 'horror', label: 'Horror', key: 'horror', flower: 'lavender', tone: 'plum' },
  { slug: 'adventure', label: 'Adventure', key: 'adventure_and_adventurers', flower: 'sunflower', tone: 'sunflower' },
  { slug: 'poetry', label: 'Poetry', key: 'poetry', flower: 'lily', tone: 'peach' },
  { slug: 'history', label: 'History', key: 'history', flower: 'sunflower', tone: 'butter' },
  { slug: 'philosophy', label: 'Philosophy', key: 'philosophy', flower: 'lavender', tone: 'lavender' },
  { slug: 'manga', label: 'Manga & Comics', key: 'manga', flower: 'tulip', tone: 'tulip' },
  { slug: 'children', label: "Children's & YA", key: 'juvenile_fiction', flower: 'daisy', tone: 'butter' },
  { slug: 'classics', label: 'Classics', key: 'classic_literature', flower: 'daisy', tone: 'sage' },
].map((g) => ({
  ...g,
  message: GENRE_MESSAGES[g.slug] || PAGE_MESSAGES.genres,
  discoverTo: `/discover?genre=${g.slug}`,
}))

/* "thriller" is an old link; it shares the mystery shelf. */
export const GENRE_ALIASES = { thriller: 'mystery', 'mystery-thriller': 'mystery', ya: 'children' }

const bio = (label, extra) => ({ label, query: `subject_key:biography AND ${extra}` })

export const BIOGRAPHIES_PAGE = {
  slug: 'biographies',
  label: 'Biographies & Real Lives',
  eyebrow: 'True stories',
  intro: 'Memoirs, autobiographies and lives written by others: real people, told in full.',
  key: 'biography',
  flower: 'lily',
  tone: 'peach',
  message: PAGE_MESSAGES.biographies,
  discoverTo: '/discover?genre=biography',
  themes: [
    { label: 'Memoirs', query: 'subject:"Memoir" OR subject:"Memoirs"' },
    { label: 'Autobiographies', query: 'subject:"Autobiography"' },
    bio('Women’s lives', 'subject_key:women'),
    bio('Scientists', 'subject_key:scientists'),
    bio('Artists', 'subject_key:artists'),
    bio('Athletes', 'subject_key:athletes'),
    bio('Leaders', '(subject_key:presidents OR subject_key:statesmen)'),
  ],
}

export const MOTIVATION_PAGE = {
  slug: 'motivation',
  label: 'Motivation & Personal Growth',
  eyebrow: 'Your next chapter',
  intro: 'Habits, focus, confidence and calm: the books readers reach for when they want to begin again.',
  key: 'self-help',
  flower: 'sunflower',
  tone: 'sunflower',
  message: PAGE_MESSAGES.motivation,
  discoverTo: '/discover?subject=Self-help',
  themes: [
    { label: 'Habits', query: 'subject:"Habits"' },
    { label: 'Mindset & confidence', query: 'subject:"Self-confidence" OR subject:"Self-actualization (Psychology)"' },
    { label: 'Focus & time', query: 'subject:"Time management"' },
    { label: 'Motivation', query: 'subject:"Motivation (Psychology)"' },
    { label: 'Happiness', query: 'subject:"Happiness"' },
    { label: 'Calm & mindfulness', query: 'subject:"Mindfulness (Psychology)"' },
    { label: 'Leadership', query: 'subject_key:leadership' },
  ],
}

/* Homepage collections keep their place; these join them on the collections page. */
const MORE_COLLECTIONS = [
  { key: 'coming-of-age', title: 'Coming of Age', blurb: 'The summers, mistakes and first loves that made someone who they are.', subject: 'bildungsromans', tone: 'mint' },
  { key: 'myths', title: 'Myths & Legends', blurb: 'Gods, heroes and monsters: the oldest stories, still being told.', subject: 'mythology', tone: 'lavender' },
  { key: 'short-stories', title: 'Short & Unforgettable', blurb: 'Whole worlds you can finish before your tea goes cold.', subject: 'short_stories', tone: 'butter' },
  { key: 'nature', title: 'The Wild World', blurb: 'Forests, oceans and the quiet lives of everything that grows.', subject: 'nature', tone: 'sage' },
]

export const COLLECTION_PAGES = [...COLLECTIONS, ...MORE_COLLECTIONS].map((c) => ({
  slug: c.key,
  label: c.title,
  eyebrow: 'Curated collection',
  intro: c.blurb,
  key: c.subject,
  tone: c.tone,
  flower: { plum: 'lavender', lavender: 'lavender', tulip: 'tulip', peach: 'lily', butter: 'daisy', sunflower: 'sunflower' }[c.tone] || 'daisy',
  message: PAGE_MESSAGES.collections,
}))

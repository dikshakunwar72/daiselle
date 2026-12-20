/**
 * DAISELLE's original literary messages: one for every major page,
 * plus extras for empty states, loading screens and errors.
 * Keep each page's line unique.
 */
export const PAGE_MESSAGES = {
  home: 'Somewhere between the pages, you will find a world of your own.',
  discover: 'Every book is a door. You only have to choose which world to enter.',
  bookDetail: 'A story does not end when the last page turns.',
  authors: 'Behind every unforgettable world, there is a mind that imagined it.',
  characters: 'Some fictional people leave very real footprints in our hearts.',
  genres: 'Every shelf is a different season of the same garden.',
  biographies: 'Real lives can tell the most extraordinary stories.',
  motivation: 'Turn the page. Your next chapter is still unwritten.',
  adaptations: 'First we imagine the world. Then we watch it come alive.',
  upcoming: 'Some stories are preparing for a new kind of life.',
  comparison: 'The book and the screen are two mirrors held up to the same dream.',
  journal: 'A reader never truly finishes a journey; they carry it into the next story.',
  favorites: 'Some books are read once. Others become a part of us.',
  quotes: 'Some sentences are worth pressing between pages, like flowers.',
  goals: 'A goal is just a garden you promise to keep watering.',
  collections: 'Every reader has a universe of their own.',
  search: 'Looking for a story? Perhaps it has been waiting for you.',
  about: 'A little garden for curious minds and endless stories.',
  contact: 'Every great library grows through the people who love it.',
  privacy: 'Your reading life is yours alone.',
  terms: 'A few gentle rules to keep the garden kind.',
  login: 'Welcome back. Your bookmark is exactly where you left it.',
  register: 'Every reader begins with a single page. This is yours.',
  forgot: 'Even the best readers lose their place. We’ll help you find it.',
  reset: 'A fresh page, and a new key to the garden gate.',
  worldMap: 'Every country keeps a library of its own dreams.',
  designSystem: 'Before the garden grows, we choose the seeds with care.',
}

export const GENRE_MESSAGES = {
  romance: 'Some stories make the heart believe in a little more magic.',
  fantasy: "Reality has its limits. Stories don't.",
  mystery: 'Every secret has a story. Every page holds a clue.',
  thriller: 'Every secret has a story. Every page holds a clue.',
  horror: 'Not every story is meant to let you sleep peacefully.',
  'science-fiction': 'Somewhere beyond the stars, another story is waiting.',
  adventure: 'Adventure begins where curiosity takes you.',
  poetry: 'Some truths are too delicate to be said any other way.',
  history: 'The past is a book that keeps rewriting how we read the present.',
  philosophy: 'Every great question is a garden path with no final gate.',
  manga: 'Every panel is a heartbeat; every page, a whole world in motion.',
  children: 'The first books we love teach us how to love every book after.',
}

export const STATE_MESSAGES = {
  loading: [
    'Gathering petals and pages…',
    'Dusting off the shelves…',
    'Watering the stories…',
    'Turning to the right chapter…',
  ],
  empty: 'This corner of the garden has not bloomed yet.',
  emptySearch: 'No story answered this time. Try another path through the garden.',
  emptyShelf: 'An empty shelf is only a story waiting to be chosen.',
  noReviews: 'No reviews yet. Every conversation begins with one reader.',
  notAvailable: 'Not available',
  error: 'A page slipped out of the binding. Please try again.',
  notFound: 'Even the best maps have blank corners. This page is one of them.',
  offline: 'The garden gate is closed for now. Check your connection.',
}

export const FOOTER_MESSAGE = 'May your shelves be full and your imagination never run out of pages.'
export const BRAND_LINE = 'DAISELLE — Where stories bloom, worlds unfold, and every reader belongs.'

export const randomLoadingMessage = () =>
  STATE_MESSAGES.loading[Math.floor(Math.random() * STATE_MESSAGES.loading.length)]

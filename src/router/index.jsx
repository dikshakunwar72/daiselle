import { createBrowserRouter } from 'react-router'
import RootLayout from '@/layouts/RootLayout'
import HomePage from '@/pages/Home/HomePage'
import DesignSystemPage from '@/pages/DesignSystem/DesignSystemPage'
import NotFoundPage from '@/pages/NotFound/NotFoundPage'
import PlaceholderPage, { GenrePlaceholderPage } from '@/pages/Placeholder/PlaceholderPage'
import { PAGE_MESSAGES as M } from '@/utils/literaryMessages'

/** Builds a placeholder route component; each one is replaced as its step is built. */
const soon = (props) => {
  const Page = () => <PlaceholderPage {...props} />
  return Page
}

export const router = createBrowserRouter([
  {
    Component: RootLayout,
    children: [
      { index: true, Component: HomePage },
      { path: 'design-system', Component: DesignSystemPage },

      { path: 'discover', Component: soon({ title: 'Discover Books', eyebrow: 'Discover', message: M.discover, flower: 'sunflower', step: 4 }) },
      { path: 'discover/mood', Component: soon({ title: 'Bloom Mood Finder', eyebrow: 'Discover', crumbs: [{ label: 'Discover', to: '/discover' }, { label: 'Mood finder' }], message: 'Tell us how your heart feels; the garden will choose a path.', flower: 'tulip', step: 4 }) },
      { path: 'books', Component: soon({ title: 'Books', eyebrow: 'The library', message: M.discover, flower: 'daisy', step: 4 }) },
      { path: 'books/:id', Component: soon({ title: 'Book details', eyebrow: 'Book', crumbs: [{ label: 'Books', to: '/books' }, { label: 'Book' }], message: M.bookDetail, flower: 'lily', step: 4 }) },
      { path: 'authors', Component: soon({ title: 'Authors', eyebrow: 'The minds behind the worlds', message: M.authors, flower: 'sunflower', step: 5 }) },
      { path: 'authors/:id', Component: soon({ title: 'Author profile', eyebrow: 'Author', crumbs: [{ label: 'Authors', to: '/authors' }, { label: 'Profile' }], message: M.authors, flower: 'sunflower', step: 5 }) },
      { path: 'characters', Component: soon({ title: 'Characters', eyebrow: 'Fictional people', message: M.characters, flower: 'tulip', step: 5 }) },
      { path: 'genres', Component: soon({ title: 'Genres', eyebrow: 'Every season of the garden', message: M.genres, flower: 'lavender', step: 6 }) },
      { path: 'genres/:slug', Component: GenrePlaceholderPage },
      { path: 'biographies', Component: soon({ title: 'Biographies & Real Lives', eyebrow: 'True stories', message: M.biographies, flower: 'lily', step: 6 }) },
      { path: 'motivation', Component: soon({ title: 'Motivation & Personal Growth', eyebrow: 'Your next chapter', message: M.motivation, flower: 'sunflower', step: 6 }) },
      { path: 'collections', Component: soon({ title: 'Curated Collections', eyebrow: 'Collections', message: M.collections, flower: 'daisy', step: 6 }) },
      { path: 'collections/:key', Component: soon({ title: 'Collection', eyebrow: 'Curated collection', crumbs: [{ label: 'Collections', to: '/collections' }, { label: 'Collection' }], message: M.collections, flower: 'daisy', step: 6 }) },
      { path: 'world-map', Component: soon({ title: 'Literary World Map', eyebrow: 'Countries & languages', message: M.worldMap, flower: 'lavender', step: 6 }) },
      { path: 'adaptations', Component: soon({ title: 'Book-to-Screen Adaptations', eyebrow: 'Adaptations', message: M.adaptations, flower: 'tulip', step: 7 }) },
      { path: 'adaptations/upcoming', Component: soon({ title: 'Upcoming Adaptations', eyebrow: 'Coming to screens', crumbs: [{ label: 'Adaptations', to: '/adaptations' }, { label: 'Upcoming' }], message: M.upcoming, flower: 'lily', step: 7 }) },
      { path: 'adaptations/compare', Component: soon({ title: 'Book vs. Screen', eyebrow: 'Comparisons', crumbs: [{ label: 'Adaptations', to: '/adaptations' }, { label: 'Book vs. screen' }], message: M.comparison, flower: 'daisy', step: 7 }) },
      { path: 'journal', Component: soon({ title: 'Reading Journal', eyebrow: 'Your garden', message: M.journal, flower: 'lavender', step: 8 }) },
      { path: 'journal/quotes', Component: soon({ title: 'Saved Quotes', eyebrow: 'Reading Journal', crumbs: [{ label: 'Reading Journal', to: '/journal' }, { label: 'Saved quotes' }], message: 'Some sentences are worth pressing between pages, like flowers.', flower: 'tulip', step: 8 }) },
      { path: 'journal/goals', Component: soon({ title: 'Reading Goals', eyebrow: 'Reading Journal', crumbs: [{ label: 'Reading Journal', to: '/journal' }, { label: 'Goals' }], message: 'A goal is just a garden you promise to keep watering.', flower: 'sunflower', step: 8 }) },
      { path: 'favorites', Component: soon({ title: 'Favorites', eyebrow: 'Your garden', message: M.favorites, flower: 'tulip', step: 8 }) },
      { path: 'login', Component: soon({ title: 'Sign in', eyebrow: 'Welcome back', message: M.login, flower: 'daisy', step: 8 }) },
      { path: 'register', Component: soon({ title: 'Join DAISELLE', eyebrow: 'New reader', message: M.register, flower: 'sunflower', step: 8 }) },
      { path: 'search', Component: soon({ title: 'Search', eyebrow: 'Find a story', message: M.search, flower: 'lavender', step: 9 }) },
      { path: 'about', Component: soon({ title: 'About DAISELLE', eyebrow: 'Our garden', message: M.about, flower: 'daisy', step: 9 }) },
      { path: 'contact', Component: soon({ title: 'Contact', eyebrow: 'Say hello', message: M.contact, flower: 'lily', step: 9 }) },
      { path: 'privacy', Component: soon({ title: 'Privacy Policy', eyebrow: 'Legal', message: 'Your reading life is yours alone.', flower: 'lavender', step: 9 }) },
      { path: 'terms', Component: soon({ title: 'Terms of Use', eyebrow: 'Legal', message: 'A few gentle rules to keep the garden kind.', flower: 'daisy', step: 9 }) },

      { path: '*', Component: NotFoundPage },
    ],
  },
])

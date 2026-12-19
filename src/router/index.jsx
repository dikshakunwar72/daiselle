import { createBrowserRouter } from 'react-router'
import RootLayout from '@/layouts/RootLayout'
import HomePage from '@/pages/Home/HomePage'
import DesignSystemPage from '@/pages/DesignSystem/DesignSystemPage'
import NotFoundPage from '@/pages/NotFound/NotFoundPage'
import PlaceholderPage from '@/pages/Placeholder/PlaceholderPage'
import DiscoverPage from '@/pages/Discover/DiscoverPage'
import BookPage from '@/pages/Book/BookPage'
import AuthorsPage from '@/pages/Authors/AuthorsPage'
import AuthorPage from '@/pages/Authors/AuthorPage'
import CharactersPage from '@/pages/Characters/CharactersPage'
import CharacterPage from '@/pages/Characters/CharacterPage'
import GenresPage from '@/pages/Genres/GenresPage'
import GenrePage from '@/pages/Genres/GenrePage'
import BiographiesPage from '@/pages/Biographies/BiographiesPage'
import MotivationPage from '@/pages/Motivation/MotivationPage'
import CollectionsPage from '@/pages/Collections/CollectionsPage'
import CollectionPage from '@/pages/Collections/CollectionPage'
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

      { path: 'discover', Component: DiscoverPage },
      { path: 'discover/mood', Component: DiscoverPage },
      { path: 'books', Component: DiscoverPage },
      { path: 'books/:id', Component: BookPage },
      { path: 'authors', Component: AuthorsPage },
      { path: 'authors/:id', Component: AuthorPage },
      { path: 'characters', Component: CharactersPage },
      { path: 'characters/:name', Component: CharacterPage },
      { path: 'genres', Component: GenresPage },
      { path: 'genres/:slug', Component: GenrePage },
      { path: 'biographies', Component: BiographiesPage },
      { path: 'motivation', Component: MotivationPage },
      { path: 'collections', Component: CollectionsPage },
      { path: 'collections/:key', Component: CollectionPage },
      // the map and its country outlines load only when the page is opened
      { path: 'world-map', lazy: async () => ({ Component: (await import('@/pages/WorldMap/WorldMapPage')).default }) },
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

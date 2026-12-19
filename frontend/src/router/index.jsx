import { createBrowserRouter } from 'react-router'
import RootLayout from '@/layouts/RootLayout'
import HomePage from '@/pages/Home/HomePage'
import DesignSystemPage from '@/pages/DesignSystem/DesignSystemPage'
import NotFoundPage from '@/pages/NotFound/NotFoundPage'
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
      // adaptation pages load with their data snapshot only when opened
      { path: 'adaptations', lazy: async () => ({ Component: (await import('@/pages/Adaptations/AdaptationsPage')).default }) },
      { path: 'adaptations/upcoming', lazy: async () => ({ Component: (await import('@/pages/Adaptations/UpcomingPage')).default }) },
      { path: 'adaptations/compare', lazy: async () => ({ Component: (await import('@/pages/Adaptations/ComparePage')).default }) },
      { path: 'adaptations/:id', lazy: async () => ({ Component: (await import('@/pages/Adaptations/AdaptationPage')).default }) },
      // the reader's own pages load only when opened
      { path: 'journal', lazy: async () => ({ Component: (await import('@/pages/Journal/JournalPage')).default }) },
      { path: 'journal/quotes', lazy: async () => ({ Component: (await import('@/pages/Journal/QuotesPage')).default }) },
      { path: 'journal/goals', lazy: async () => ({ Component: (await import('@/pages/Journal/GoalsPage')).default }) },
      { path: 'favorites', lazy: async () => ({ Component: (await import('@/pages/Journal/FavoritesPage')).default }) },
      { path: 'login', lazy: async () => ({ Component: (await import('@/pages/Auth/LoginPage')).default }) },
      { path: 'register', lazy: async () => ({ Component: (await import('@/pages/Auth/RegisterPage')).default }) },
      // search and the information pages load only when opened
      { path: 'search', lazy: async () => ({ Component: (await import('@/pages/Search/SearchPage')).default }) },
      { path: 'about', lazy: async () => ({ Component: (await import('@/pages/Info/AboutPage')).default }) },
      { path: 'contact', lazy: async () => ({ Component: (await import('@/pages/Info/ContactPage')).default }) },
      { path: 'privacy', lazy: async () => ({ Component: (await import('@/pages/Info/PrivacyPage')).default }) },
      { path: 'terms', lazy: async () => ({ Component: (await import('@/pages/Info/TermsPage')).default }) },

      { path: '*', Component: NotFoundPage },
    ],
  },
])

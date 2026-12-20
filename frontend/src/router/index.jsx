import { createBrowserRouter } from 'react-router'
import RootLayout from '@/layouts/RootLayout'
import HomePage from '@/pages/Home/HomePage'
import NotFoundPage from '@/pages/NotFound/NotFoundPage'
import RouteError from '@/pages/NotFound/RouteError'
import { LoadingBloom } from '@/components/common/States'

/*
 * Only the home page is in the first download. Every other page's code is
 * fetched the first time it's opened, so the site starts faster.
 */
const page = (load) => async () => ({ Component: (await load()).default })

/** Shown for a moment when a page is opened straight from its link, while its code arrives. */
function FirstLoad() {
  return <LoadingBloom className="min-h-dvh justify-center" />
}

export const router = createBrowserRouter([
  {
    Component: RootLayout,
    HydrateFallback: FirstLoad,
    ErrorBoundary: RouteError,
    children: [
      {
        // errors show inside the layout, so the menu and footer stay usable
        ErrorBoundary: RouteError,
        children: [
          { index: true, Component: HomePage },
          { path: 'design-system', lazy: page(() => import('@/pages/DesignSystem/DesignSystemPage')) },

          { path: 'discover', lazy: page(() => import('@/pages/Discover/DiscoverPage')) },
          { path: 'discover/mood', lazy: page(() => import('@/pages/Discover/DiscoverPage')) },
          { path: 'books', lazy: page(() => import('@/pages/Discover/DiscoverPage')) },
          { path: 'books/:id', lazy: page(() => import('@/pages/Book/BookPage')) },
          { path: 'authors', lazy: page(() => import('@/pages/Authors/AuthorsPage')) },
          { path: 'authors/:id', lazy: page(() => import('@/pages/Authors/AuthorPage')) },
          { path: 'characters', lazy: page(() => import('@/pages/Characters/CharactersPage')) },
          { path: 'characters/:name', lazy: page(() => import('@/pages/Characters/CharacterPage')) },
          { path: 'genres', lazy: page(() => import('@/pages/Genres/GenresPage')) },
          { path: 'genres/:slug', lazy: page(() => import('@/pages/Genres/GenrePage')) },
          { path: 'biographies', lazy: page(() => import('@/pages/Biographies/BiographiesPage')) },
          { path: 'motivation', lazy: page(() => import('@/pages/Motivation/MotivationPage')) },
          { path: 'collections', lazy: page(() => import('@/pages/Collections/CollectionsPage')) },
          { path: 'collections/:key', lazy: page(() => import('@/pages/Collections/CollectionPage')) },
          { path: 'world-map', lazy: page(() => import('@/pages/WorldMap/WorldMapPage')) },

          { path: 'adaptations', lazy: page(() => import('@/pages/Adaptations/AdaptationsPage')) },
          { path: 'adaptations/upcoming', lazy: page(() => import('@/pages/Adaptations/UpcomingPage')) },
          { path: 'adaptations/compare', lazy: page(() => import('@/pages/Adaptations/ComparePage')) },
          { path: 'adaptations/:id', lazy: page(() => import('@/pages/Adaptations/AdaptationPage')) },

          { path: 'journal', lazy: page(() => import('@/pages/Journal/JournalPage')) },
          { path: 'journal/quotes', lazy: page(() => import('@/pages/Journal/QuotesPage')) },
          { path: 'journal/goals', lazy: page(() => import('@/pages/Journal/GoalsPage')) },
          { path: 'favorites', lazy: page(() => import('@/pages/Journal/FavoritesPage')) },
          { path: 'login', lazy: page(() => import('@/pages/Auth/LoginPage')) },
          { path: 'register', lazy: page(() => import('@/pages/Auth/RegisterPage')) },
          { path: 'forgot-password', lazy: page(() => import('@/pages/Auth/ForgotPasswordPage')) },
          { path: 'reset-password', lazy: page(() => import('@/pages/Auth/ResetPasswordPage')) },

          { path: 'search', lazy: page(() => import('@/pages/Search/SearchPage')) },
          { path: 'about', lazy: page(() => import('@/pages/Info/AboutPage')) },
          { path: 'contact', lazy: page(() => import('@/pages/Info/ContactPage')) },
          { path: 'privacy', lazy: page(() => import('@/pages/Info/PrivacyPage')) },
          { path: 'terms', lazy: page(() => import('@/pages/Info/TermsPage')) },

          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
])

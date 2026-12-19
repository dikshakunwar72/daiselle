import { createBrowserRouter } from 'react-router'
import RootLayout from '@/layouts/RootLayout'
import DesignSystemPage from '@/pages/DesignSystem/DesignSystemPage'
import NotFoundPage from '@/pages/NotFound/NotFoundPage'

export const router = createBrowserRouter([
  {
    Component: RootLayout,
    children: [
      // Step 3 replaces this index route with the real homepage.
      { index: true, Component: DesignSystemPage },
      { path: 'design-system', Component: DesignSystemPage },
      { path: '*', Component: NotFoundPage },
    ],
  },
])

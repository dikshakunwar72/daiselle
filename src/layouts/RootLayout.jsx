import { Outlet } from 'react-router'

/**
 * App shell. In Step 2 this gains the navbar, mobile drawer, breadcrumbs,
 * toasts and footer.
 */
export default function RootLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-ink"
      >
        Skip to content
      </a>
      <main id="main" className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}

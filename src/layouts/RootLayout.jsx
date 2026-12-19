import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import Navbar from '@/components/navigation/Navbar'
import Footer from '@/components/navigation/Footer'
import ToastViewport from '@/components/common/ToastViewport'

/** App shell: skip link, navbar, page (with a soft fade between routes), footer, toasts. */
export default function RootLayout() {
  const { pathname } = useLocation()
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-ink"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <div key={pathname} className="page-enter">
          <Outlet />
        </div>
      </main>
      <Footer />
      <ToastViewport />
      <ScrollRestoration />
    </div>
  )
}

import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import Navbar from '@/components/navigation/Navbar'
import Footer from '@/components/navigation/Footer'
import ToastViewport from '@/components/common/ToastViewport'
import PetalFall from '@/components/botanical/PetalFall'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useParallax, useSectionReveal } from '@/hooks/useGardenMotion'

/**
 * App shell: skip link, navbar, page (with a soft fade between routes), footer,
 * toasts, and the site-wide garden motion (falling petals, parallax, section reveals).
 */
export default function RootLayout() {
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  useParallax(reduce)
  useSectionReveal(reduce)
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-ink"
      >
        Skip to content
      </a>
      <PetalFall reduce={reduce} />
      <Navbar />
      <main id="main" tabIndex={-1} className="relative z-[1] flex-1 outline-none">
        <div key={pathname} className="page-enter">
          <Outlet />
        </div>
      </main>
      <div className="relative z-[1]">
        <Footer />
      </div>
      <ToastViewport />
      <ScrollRestoration />
    </div>
  )
}

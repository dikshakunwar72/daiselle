import { Link, isRouteErrorResponse, useRouteError } from 'react-router'
import Button from '@/components/common/Button'
import { RefreshIcon } from '@/components/common/Icons'
import { Tulip } from '@/components/botanical/Flowers'
import NotFoundPage from './NotFoundPage'

/* A page's code file couldn't be downloaded: usually a dropped connection, or a newer version of the site was published. */
const LOAD_FAILED = /dynamically imported module|importing a module script failed|error loading dynamically|failed to fetch/i

/** Shown in place of a page that failed, keeping the menu and footer around it. */
export default function RouteError() {
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />
  const loadFailed = LOAD_FAILED.test(String(error?.message || error))
  if (import.meta.env.DEV) console.error(error)
  return (
    <section role="alert" className="container-garden grid min-h-[60dvh] place-items-center py-20 text-center">
      <div className="max-w-md">
        <Tulip size={84} className="mx-auto rotate-[14deg]" />
        <h1 className="mt-6 text-4xl md:text-5xl">{loadFailed ? 'This page didn’t arrive' : 'A page slipped out'}</h1>
        <p className="mt-4 text-ink-soft">
          {loadFailed
            ? 'Part of the site couldn’t be downloaded. Check your connection and reload. If DAISELLE was just updated, reloading fetches the new version.'
            : 'Something went wrong while showing this page. Reloading usually fixes it.'}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button onClick={() => window.location.reload()}>
            <RefreshIcon size={18} /> Reload the page
          </Button>
          <Link to="/" reloadDocument className="inline-flex h-11 items-center rounded-full border border-line-strong px-5 font-medium text-heading hover:bg-primary-wash">
            Go to the home page
          </Link>
        </div>
      </div>
    </section>
  )
}

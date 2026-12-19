import { Link } from 'react-router'
import { Tulip } from '@/components/botanical/Flowers'
import { STATE_MESSAGES } from '@/utils/literaryMessages'

export default function NotFoundPage() {
  return (
    <section className="container-garden grid min-h-[70dvh] place-items-center py-24 text-center">
      <div className="max-w-md">
        <Tulip size={96} className="mx-auto animate-sway origin-bottom" />
        <p className="eyebrow mt-6">Error 404 · Missing page</p>
        <h1 className="mt-3 text-5xl">Lost between chapters</h1>
        <p className="mt-4 font-literary text-xl text-ink-soft">{STATE_MESSAGES.notFound}</p>
        <Link
          to="/"
          className="mt-8 inline-flex rounded-full bg-primary px-6 py-3 font-medium text-primary-ink shadow-soft transition hover:bg-primary-hover"
        >
          Return to the garden
        </Link>
      </div>
    </section>
  )
}

import { useEffect, useState } from 'react'
import Button from '@/components/common/Button'
import Chip, { NotAvailable } from '@/components/common/Chip'
import LiteraryMessage from '@/components/common/LiteraryMessage'
import SectionHeading from '@/components/common/SectionHeading'
import Breadcrumbs from '@/components/navigation/Breadcrumbs'
import { Modal } from '@/components/common/Dialog'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import Pagination from '@/components/common/Pagination'
import SortSelect from '@/components/common/SortSelect'
import { BookGridSkeleton, EmptyState, ErrorState, LoadingBloom } from '@/components/common/States'
import { RatingBreakdown, RatingSourceCard, StarInput } from '@/components/common/Rating'
import BookCover from '@/components/books/BookCover'
import { ArrowRightIcon, BookmarkIcon, HeartIcon } from '@/components/common/Icons'
import { toast } from '@/store/toastStore'
import { coverUrl, getWorkRatings } from '@/services/openLibrary'
import { toFriendlyError } from '@/services/apiClient'

/* A real work, used to demonstrate the rating components with live data. */
const DEMO_WORK = {
  key: '/works/OL66554W',
  title: 'Pride and Prejudice',
  author: 'Jane Austen',
  coverId: 14348537,
}

function Panel({ title, children, className = '' }) {
  return (
    <div className={`rounded-card border border-line bg-surface p-6 shadow-soft md:p-8 ${className}`}>
      <h3 className="mb-5 font-sans text-sm font-semibold tracking-wide text-ink-soft uppercase">{title}</h3>
      {children}
    </div>
  )
}

/** Fetches real Open Library ratings, so the preview never shows invented numbers. */
function LiveRatings() {
  const [state, setState] = useState({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const ctrl = new AbortController()
    setState({ status: 'loading' })
    getWorkRatings(DEMO_WORK.key, { signal: ctrl.signal })
      .then((rating) => setState({ status: 'done', rating }))
      .catch((err) => {
        const message = toFriendlyError(err)
        if (message) setState({ status: 'error', message })
      })
    return () => ctrl.abort()
  }, [attempt])

  if (state.status === 'loading') return <LoadingBloom message="Fetching live ratings from Open Library…" />
  if (state.status === 'error')
    return <ErrorState message={state.message} onRetry={() => setAttempt((n) => n + 1)} />

  const goodreads = {
    source: 'Goodreads',
    url: `https://www.goodreads.com/search?q=${encodeURIComponent(`${DEMO_WORK.title} ${DEMO_WORK.author}`)}`,
    average: null,
  }

  return (
    <div className="grid gap-6 md:grid-cols-[10rem_1fr]">
      <div>
        <BookCover src={coverUrl({ coverId: DEMO_WORK.coverId })} title={DEMO_WORK.title} author={DEMO_WORK.author} />
        <p className="mt-3 font-display text-lg leading-tight font-semibold text-heading">{DEMO_WORK.title}</p>
        <p className="text-sm text-ink-faint">{DEMO_WORK.author}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <RatingSourceCard rating={state.rating} />
        <RatingSourceCard rating={goodreads} />
        <div className="rounded-2xl border border-line bg-surface p-5 sm:col-span-2">
          <h4 className="mb-4 font-sans text-sm font-semibold tracking-wide text-ink-soft uppercase">
            Open Library rating distribution
          </h4>
          <RatingBreakdown counts={state.rating.counts} source="Open Library" />
        </div>
      </div>
    </div>
  )
}

export default function ComponentGallery() {
  const [modalOpen, setModalOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [page, setPage] = useState(4)
  const [sort, setSort] = useState('popular')
  const [myRating, setMyRating] = useState(0)
  const [saved, setSaved] = useState(false)

  return (
    <div className="grid gap-6">
      <Panel title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Discover Books</Button>
          <Button variant="secondary">Explore the Literary World</Button>
          <Button variant="soft">Soft</Button>
          <Button variant="ghost">Ghost <ArrowRightIcon size={16} /></Button>
          <Button variant="danger" size="sm">Delete review</Button>
          <Button size="sm" disabled>Disabled</Button>
          <Button
            variant="secondary"
            size="icon"
            aria-label={saved ? 'Remove bookmark' : 'Bookmark this book'}
            aria-pressed={saved}
            onClick={() => setSaved((s) => !s)}
          >
            <BookmarkIcon filled={saved} />
          </Button>
          <Button variant="secondary" size="icon" aria-label="Add to favorites">
            <HeartIcon />
          </Button>
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Chips & honest placeholders">
          <div className="flex flex-wrap gap-2">
            <Chip tone="lavender">Fantasy</Chip>
            <Chip tone="tulip">Romance</Chip>
            <Chip tone="sage">Mystery</Chip>
            <Chip tone="butter">Poetry</Chip>
            <Chip tone="peach">Memoir</Chip>
            <Chip tone="mint" size="sm">Translated</Chip>
            <Chip tone="outline" size="sm">Series #1</Chip>
            <NotAvailable />
          </div>
        </Panel>
        <Panel title="Breadcrumbs & literary message">
          <Breadcrumbs items={[{ label: 'Books', to: '/books' }, { label: 'Classics', to: '/genres' }, { label: 'Pride and Prejudice' }]} />
          <LiteraryMessage flower="lily" className="mt-6">A story does not end when the last page turns.</LiteraryMessage>
        </Panel>
      </div>

      <Panel title="Section heading">
        <SectionHeading
          eyebrow="Trending now"
          title="Books the world is reading"
          intro="What curious minds everywhere are carrying this week."
          viewAllTo="/discover"
          className="!mb-0"
        />
      </Panel>

      <Panel title="Ratings · live data from Open Library">
        <LiveRatings />
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Your rating (DAISELLE members)">
          <StarInput value={myRating} onChange={setMyRating} />
          <p className="mt-4 text-sm text-ink-faint">
            Preview only. Nothing is saved until accounts exist in Step 8.
          </p>
        </Panel>
        <Panel title="Dialogs & toasts">
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => setModalOpen(true)}>Open modal</Button>
            <Button variant="secondary" onClick={() => setConfirmOpen(true)}>Confirm dialog</Button>
            <Button variant="soft" onClick={() => toast.success('Added to your shelf', 'Pride and Prejudice is now in Want to Read.')}>
              Success toast
            </Button>
            <Button variant="soft" onClick={() => toast.info('A new chapter', 'Reading journals arrive in Step 8.')}>
              Info toast
            </Button>
            <Button variant="soft" onClick={() => toast.warning('Spoilers ahead', 'This section reveals the ending.')}>
              Warning toast
            </Button>
            <Button variant="soft" onClick={() => toast.error('Could not save', 'Please try again in a moment.')}>
              Error toast
            </Button>
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Sorting & pagination">
          <SortSelect
            value={sort}
            onChange={setSort}
            options={[
              { value: 'popular', label: 'Most popular' },
              { value: 'rated', label: 'Highest rated' },
              { value: 'recent', label: 'Recently published' },
              { value: 'oldest', label: 'Oldest publications' },
              { value: 'az', label: 'Alphabetical' },
              { value: 'reviewed', label: 'Most reviewed' },
            ]}
          />
          <Pagination page={page} totalPages={20} onPageChange={setPage} className="mt-6 justify-start" />
        </Panel>
        <Panel title="Covers">
          <div className="grid grid-cols-3 gap-4">
            <BookCover src={coverUrl({ coverId: DEMO_WORK.coverId })} title={DEMO_WORK.title} author={DEMO_WORK.author} />
            <BookCover src={null} title="A book without a cover in any source" />
            <BookCover src="https://covers.openlibrary.org/b/id/0-M.jpg?default=false" title="A cover that failed to load" />
          </div>
        </Panel>
      </div>

      <Panel title="Loading skeleton">
        <BookGridSkeleton count={6} />
      </Panel>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Loading"><LoadingBloom /></Panel>
        <Panel title="Empty"><EmptyState className="!py-4" action={<Button size="sm" to="/discover">Discover books</Button>} /></Panel>
        <Panel title="Error"><ErrorState className="!py-4" onRetry={() => toast.info('Retrying…')} /></Panel>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="A quiet room in the library"
        description="Modals trap focus, close with Escape or a click outside, and return focus to where you were."
        footer={<Button onClick={() => setModalOpen(false)}>Close the book</Button>}
      >
        <LiteraryMessage flower="lavender">Every reader has a universe of their own.</LiteraryMessage>
      </Modal>
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false)
          toast.success('Review deleted')
        }}
        tone="danger"
        title="Delete this review?"
        message="Your words will be removed from DAISELLE. This can't be undone."
        confirmLabel="Delete review"
      />
    </div>
  )
}

import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import BookCover from '@/components/books/BookCover'
import PageHeader from '@/components/common/PageHeader'
import SourceNote from '@/components/common/SourceNote'
import { FilmIcon, SearchIcon } from '@/components/common/Icons'
import { ErrorState, Skeleton } from '@/components/common/States'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { coversFor, filterAdaptations, loadAdaptations } from './adaptationData'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import { formatNumber } from '@/utils/format'

const SHOWN = 30

function Pair({ a, cover }) {
  return (
    <Link
      to={`/adaptations/${a.id}`}
      className="group grid h-full grid-cols-[3.5rem_auto_1fr] items-center gap-3 rounded-2xl border border-line bg-surface p-3 pr-4 transition duration-300 ease-petal hover:-translate-y-0.5 hover:shadow-soft focus-visible:outline-2 focus-visible:outline-focus"
    >
      <BookCover src={cover} title={a.book.title} compact />
      <span className="grid size-9 place-items-center rounded-full bg-tulip/40 text-heading" aria-hidden="true">
        <FilmIcon size={16} />
      </span>
      <span className="min-w-0">
        <span className="block truncate font-literary text-base text-ink-soft italic">{a.book.title}</span>
        <span className="block truncate font-display text-lg leading-tight font-semibold text-heading group-hover:underline">{a.title}</span>
        <span className="block text-xs text-ink-faint">
          {a.kind}
          {a.year ? `, ${a.year}` : ''}
        </span>
      </span>
    </Link>
  )
}

/** /adaptations/compare: choose a book and its adaptation to set side by side. */
export default function ComparePage() {
  useDocumentTitle('Book vs. Screen')
  const data = useAsync(() => loadAdaptations(), [])
  const [q, setQ] = useState('')
  const pairs = useMemo(() => filterAdaptations(data.data?.adaptations || [], { q, kind: 'all', sort: 'known' }).slice(0, SHOWN), [data.data, q])
  const covers = useAsync((signal) => coversFor(pairs.map((p) => p.book.olid), { signal }), [pairs.map((p) => p.id).join()], {
    enabled: pairs.length > 0,
  })

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Adaptations', to: '/adaptations' }, { label: 'Book vs. screen' }]}
        eyebrow="Comparisons"
        title="Book vs. Screen"
        intro="Pick a story to see the book and its adaptation side by side: when each appeared, who made them, how long they are and how readers and audiences rated them."
        message={PAGE_MESSAGES.comparison}
        flower="daisy"
      />
      <div className="container-garden py-12 md:py-16">
        <label className="relative block max-w-xl">
          <span className="sr-only">Find a book or adaptation</span>
          <SearchIcon size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-faint" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="A book, film, author or director"
            className="h-12 w-full rounded-full border border-line-strong bg-surface pr-4 pl-11 text-ink placeholder:text-ink-faint focus-visible:outline-2 focus-visible:outline-focus"
          />
        </label>
        <h2 className="mt-10 mb-5 font-sans text-sm font-semibold text-ink-soft" aria-live="polite">
          {q.trim() ? `Pairs matching “${q.trim()}”` : 'The best-known pairs'}
        </h2>
        {data.status === 'error' ? (
          <ErrorState message={data.error} onRetry={data.retry} />
        ) : data.status !== 'success' ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }, (_, i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
        ) : pairs.length === 0 ? (
          <p className="text-ink-soft">No pair matches that search. Try the book’s title or the author’s surname.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pairs.map((a) => (
              <li key={a.id}>
                <Pair a={a} cover={covers.data?.get(a.book.olid)} />
              </li>
            ))}
          </ul>
        )}
        {data.status === 'success' && (
          <SourceNote
            source="Wikidata"
            url="https://www.wikidata.org"
            note={`${formatNumber(data.data.adaptations.length)} pairs to choose from; covers from Open Library`}
            className="mt-8"
          />
        )}
      </div>
    </>
  )
}

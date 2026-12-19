import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import AdaptationCard from '@/components/adaptations/AdaptationCard'
import TmdbNotice from '@/components/adaptations/TmdbNotice'
import BookCover from '@/components/books/BookCover'
import PageHeader from '@/components/common/PageHeader'
import SectionHeading from '@/components/common/SectionHeading'
import SourceNote from '@/components/common/SourceNote'
import { SearchIcon } from '@/components/common/Icons'
import { BookGridSkeleton, EmptyState, ErrorState, Skeleton } from '@/components/common/States'
import { Tulip } from '@/components/botanical/Flowers'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { KINDS, SORTS, coversFor, decadeOf, filterAdaptations, loadAdaptations, mostAdaptedBooks } from './adaptationData'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import { formatDate, formatNumber } from '@/utils/format'
import { cx } from '@/utils/cx'

const PAGE = 24

function useCovers(olids) {
  const key = olids.join(',')
  return useAsync((signal) => coversFor(olids, { signal }), [key], { enabled: olids.length > 0 })
}

/* ------------------------------------------------------- most adapted */

function MostAdapted({ list }) {
  const books = useMemo(() => mostAdaptedBooks(list, 6), [list])
  const covers = useCovers(books.map((b) => b.olid))
  return (
    <section aria-labelledby="most-title" className="container-garden py-12 md:py-16">
      <SectionHeading id="most-title" title="Adapted again and again" intro="The books the screen keeps returning to." />
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {books.map((b) => {
          const years = b.adaptations.map((a) => a.year).filter(Boolean)
          return (
            <li key={b.olid} className="flex gap-4 rounded-2xl border border-line bg-surface p-4">
              <Link to={`/books/${b.olid}`} className="w-20 shrink-0 rounded-xl focus-visible:outline-2 focus-visible:outline-focus">
                <BookCover src={covers.data?.get(b.olid)} title={b.title} compact />
              </Link>
              <div className="min-w-0">
                <h3 className="font-display text-xl leading-tight font-semibold text-heading">
                  <Link to={`/books/${b.olid}`} className="hover:underline">
                    {b.title}
                  </Link>
                </h3>
                {b.author && <p className="text-sm text-ink-soft">{b.author}</p>}
                <p className="mt-2 font-display text-3xl font-semibold text-heading tabular-nums">
                  {b.adaptations.length}
                  <span className="ml-2 font-sans text-sm font-normal text-ink-faint">
                    screen versions{years.length > 1 ? `, ${Math.min(...years)}–${Math.max(...years)}` : ''}
                  </span>
                </p>
              </div>
            </li>
          )
        })}
      </ol>
      <p className="mt-4 text-xs text-ink-faint">Counts only adaptations with articles in more than 10 Wikipedia languages.</p>
    </section>
  )
}

/* ------------------------------------------------------------- browse */

function Browse({ list }) {
  const [params, setParams] = useSearchParams()
  const state = {
    q: params.get('q') || '',
    kind: KINDS.some((k) => k.value === params.get('type')) ? params.get('type') : 'all',
    decade: Number(params.get('decade')) || null,
    sort: SORTS.some((s) => s.value === params.get('sort')) ? params.get('sort') : 'known',
  }
  const [draft, setDraft] = useState(state.q)
  useEffect(() => setDraft(state.q), [state.q])
  const [shown, setShown] = useState(PAGE)

  const results = useMemo(() => filterAdaptations(list, state), [list, state.q, state.kind, state.decade, state.sort]) // eslint-disable-line react-hooks/exhaustive-deps
  const decades = useMemo(() => [...new Set(list.map((a) => decadeOf(a.year)).filter(Boolean))].sort((a, b) => b - a), [list])
  const visible = results.slice(0, shown)
  const covers = useCovers(visible.map((a) => a.book.olid))

  const update = (next) => {
    const p = new URLSearchParams(params)
    Object.entries(next).forEach(([k, v]) => (v && v !== 'all' && v !== 'known' ? p.set(k, v) : p.delete(k)))
    setParams(p, { replace: true, preventScrollReset: true })
    setShown(PAGE)
  }

  const select = 'h-11 rounded-full border border-line-strong bg-surface px-4 text-sm text-ink focus-visible:outline-2 focus-visible:outline-focus'

  return (
    <section aria-labelledby="browse-title" className="border-t border-line bg-bg-alt">
      <div className="container-garden py-12 md:py-16">
        <SectionHeading id="browse-title" title="Every adaptation" intro="Search by film, book, author or director, then narrow it down." />

        <div className="flex flex-col gap-4">
          <form
            role="search"
            className="flex max-w-2xl flex-col gap-3 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault()
              update({ q: draft.trim() })
            }}
          >
            <label className="relative flex-1">
              <span className="sr-only">Search adaptations</span>
              <SearchIcon size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-faint" />
              <input
                type="search"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="A film, book, author or director"
                className="h-12 w-full rounded-full border border-line-strong bg-surface pr-4 pl-11 text-ink placeholder:text-ink-faint focus-visible:outline-2 focus-visible:outline-focus"
              />
            </label>
            <button
              type="submit"
              className="h-12 rounded-full bg-primary px-6 font-medium text-primary-ink shadow-soft transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Type">
            {KINDS.map((k) => (
              <button
                key={k.value}
                type="button"
                aria-pressed={state.kind === k.value}
                onClick={() => update({ type: k.value })}
                className={cx(
                  'rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                  state.kind === k.value ? 'border-primary bg-primary text-primary-ink' : 'border-line-strong text-heading hover:bg-primary-wash',
                )}
              >
                {k.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-ink-soft">
              Decade
              <select value={state.decade || ''} onChange={(e) => update({ decade: e.target.value })} className={select}>
                <option value="">Any</option>
                {decades.map((d) => (
                  <option key={d} value={d}>
                    {d}s
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm text-ink-soft">
              Sort
              <select value={state.sort} onChange={(e) => update({ sort: e.target.value })} className={select}>
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <p className="ml-auto text-sm text-ink-soft" aria-live="polite">
              {formatNumber(results.length)} {results.length === 1 ? 'adaptation' : 'adaptations'}
            </p>
          </div>
        </div>

        <div className="mt-10">
          {results.length === 0 ? (
            <EmptyState
              title="Nothing on this reel"
              message="No adaptation matches these filters. Try a different decade or a shorter search."
              flower={Tulip}
              action={
                <button type="button" onClick={() => setParams({}, { replace: true })} className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-ink">
                  Clear filters
                </button>
              }
            />
          ) : (
            <>
              <ul className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
                {visible.map((a) => (
                  <li key={a.id}>
                    <AdaptationCard adaptation={a} cover={covers.data?.get(a.book.olid)} />
                  </li>
                ))}
              </ul>
              {shown < results.length && (
                <div className="mt-12 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShown((n) => n + PAGE)}
                    className="rounded-full border border-line-strong bg-surface px-6 py-3 font-medium text-heading transition hover:bg-primary-wash focus-visible:outline-2 focus-visible:outline-focus"
                  >
                    Show {Math.min(PAGE, results.length - shown)} more
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ page */

/** /adaptations */
export default function AdaptationsPage() {
  useDocumentTitle('Book-to-Screen Adaptations')
  const data = useAsync(() => loadAdaptations(), [])
  const list = data.data?.adaptations || []
  const books = useMemo(() => new Set(list.map((a) => a.book.olid)).size, [list])

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Adaptations' }]}
        eyebrow="Adaptations"
        title="Book-to-Screen Adaptations"
        intro="Films and series made from books. Open one to set it beside the book it came from."
        message={PAGE_MESSAGES.adaptations}
        flower="tulip"
      >
        <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
          {[
            { label: 'Screen adaptations', value: list.length },
            { label: 'Books they came from', value: books },
          ].map((s) => (
            <div key={s.label}>
              <dt className="text-xs text-ink-faint">{s.label}</dt>
              <dd className="mt-0.5 font-display text-3xl font-semibold text-heading tabular-nums">
                {data.status === 'success' ? formatNumber(s.value) : <Skeleton className="h-9 w-24" />}
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/adaptations/upcoming" className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-ink shadow-soft hover:brightness-105">
            Coming soon to screens
          </Link>
          <Link to="/adaptations/compare" className="rounded-full border border-line-strong px-5 py-2.5 text-sm font-medium text-heading hover:bg-primary-wash">
            Book vs. screen
          </Link>
        </div>
      </PageHeader>

      {data.status === 'error' ? (
        <div className="container-garden py-16">
          <ErrorState message={data.error} onRetry={data.retry} />
        </div>
      ) : data.status !== 'success' ? (
        <div className="container-garden py-16">
          <BookGridSkeleton count={12} />
        </div>
      ) : (
        <>
          <MostAdapted list={list} />
          <Browse list={list} />
          <div className="container-garden py-8">
            <SourceNote
              source="Wikidata"
              url="https://www.wikidata.org"
              note={`adaptations with articles in more than 10 Wikipedia languages, counted ${formatDate(data.data.retrieved)}; book covers from Open Library`}
              className="mt-0"
            />
            <TmdbNotice className="mt-2" />
          </div>
        </>
      )}
    </>
  )
}

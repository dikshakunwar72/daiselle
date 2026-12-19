import { useEffect, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import PageHeader from '@/components/common/PageHeader'
import BookCard from '@/components/books/BookCard'
import Pagination from '@/components/common/Pagination'
import SortSelect from '@/components/common/SortSelect'
import SourceNote from '@/components/common/SourceNote'
import { FLOWERS } from '@/components/botanical/Flowers'
import { CloseIcon, SearchIcon } from '@/components/common/Icons'
import { BookGridSkeleton, EmptyState, ErrorState } from '@/components/common/States'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { OPEN_LIBRARY_SOURCE, searchBooks } from '@/services/openLibrary'
import { FILTER_LANGUAGES, languageName } from '@/utils/languages'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import { formatNumber } from '@/utils/format'
import { cx } from '@/utils/cx'
import {
  BROWSE_MIN_RATINGS,
  BROWSE_MIN_READERS,
  GENRES,
  MOODS,
  PAGE_SIZE,
  SHELVES,
  SORTS,
  isBrowseAll,
  readParams,
  toSearchParams,
} from './discoverOptions'

/* Open Library serves deep pages slowly; 40 pages is ~1,000 books per search. */
const MAX_PAGES = 40

const flowerFor = (key) => (FLOWERS.find((f) => f.key === key) || FLOWERS[0]).Component

function MoodPicker({ active, onPick }) {
  return (
    <fieldset>
      <legend className="font-display text-2xl text-heading">How are you feeling?</legend>
      <p className="mt-1 text-sm text-ink-soft">Pick a mood and we’ll open the shelves that tend to answer it.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {MOODS.map((m) => {
          const Flower = flowerFor(m.flower)
          const on = active?.slug === m.slug
          return (
            <button
              key={m.slug}
              type="button"
              aria-pressed={on}
              onClick={() => onPick(on ? null : m.slug)}
              className={cx(
                'inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-sm transition duration-300 ease-petal',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                on
                  ? 'border-transparent bg-primary text-primary-ink shadow-soft'
                  : 'border-line bg-surface text-ink-soft hover:-translate-y-0.5 hover:border-line-strong hover:text-heading',
              )}
            >
              <Flower size={18} />
              {m.label}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

function SelectFilter({ label, value, onChange, options, anyLabel }) {
  return (
    <SortSelect
      label={label}
      value={value}
      onChange={onChange}
      options={[{ value: '', label: anyLabel }, ...options]}
      className="flex-col !items-start !gap-1"
    />
  )
}

export default function DiscoverPage() {
  const { pathname } = useLocation()
  const moodFirst = pathname.endsWith('/mood')
  const [sp, setSp] = useSearchParams()
  const state = readParams(sp)
  const resultsRef = useRef(null)
  useDocumentTitle(moodFirst ? 'Mood finder' : 'Discover books')

  /* filters start open on larger screens, folded away on phones */
  const [filtersOpen, setFiltersOpen] = useState(() => window.matchMedia('(min-width: 768px)').matches)
  const [draft, setDraft] = useState({ q: state.q, from: state.from ?? '', to: state.to ?? '' })
  useEffect(() => {
    setDraft({ q: state.q, from: state.from ?? '', to: state.to ?? '' })
  }, [state.q, state.from, state.to])

  /** Update URL params; any filter change returns to page 1. */
  const update = (changes, { keepPage = false } = {}) => {
    const next = new URLSearchParams(sp)
    for (const legacy of ['filter', 'collection']) next.delete(legacy)
    for (const [k, v] of Object.entries(changes)) {
      if (v === null || v === undefined || v === '') next.delete(k)
      else next.set(k, String(v))
    }
    if (!keepPage) next.delete('page')
    setSp(next)
  }

  const params = toSearchParams(state)
  const key = JSON.stringify(params)
  const result = useAsync((signal) => searchBooks(params, { signal }), [key])
  const totalPages = result.data ? Math.min(MAX_PAGES, Math.ceil(result.data.total / PAGE_SIZE)) : 0

  const active = [
    state.q && { key: 'q', label: `“${state.q}”` },
    state.mood && { key: 'mood', label: `Mood: ${state.mood.label}` },
    state.genre && { key: 'genre', label: state.genre.label },
    state.subject && { key: 'subject', label: `Subject: ${state.subject}` },
    state.shelf && { key: 'shelf', label: state.shelf.label },
    state.lang && { key: 'lang', label: languageName(state.lang) },
    (state.from != null || state.to != null) && {
      key: 'years',
      label: `${state.from ?? 'Any'}–${state.to ?? 'now'}`,
    },
  ].filter(Boolean)

  const clearOne = (k) => (k === 'years' ? update({ from: null, to: null }) : update({ [k]: null }))
  const sortOptions = SORTS.filter((s) => !s.needsQuery || state.q)

  const moodPicker = <MoodPicker active={state.mood} onPick={(slug) => update({ mood: slug })} />

  return (
    <>
      <PageHeader
        crumbs={moodFirst ? [{ label: 'Discover', to: '/discover' }, { label: 'Mood finder' }] : [{ label: 'Discover' }]}
        eyebrow={moodFirst ? 'Bloom mood finder' : 'Discover'}
        title={moodFirst ? 'Read how you feel' : 'Discover Books'}
        intro={
          moodFirst
            ? 'Tell us how your heart feels, and the garden will choose a path.'
            : 'Search the whole Open Library catalogue, then narrow it by genre, mood, language and era.'
        }
        message={PAGE_MESSAGES.discover}
        flower={moodFirst ? 'tulip' : 'sunflower'}
      />

      <div className="container-garden py-10 md:py-14">
        {moodFirst && <div className="mb-10">{moodPicker}</div>}

        <form
          role="search"
          className="flex flex-col gap-3 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault()
            update({ q: draft.q.trim() || null })
          }}
        >
          <label className="relative flex-1">
            <span className="sr-only">Search by title, author or keyword</span>
            <SearchIcon size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-faint" />
            <input
              type="search"
              value={draft.q}
              onChange={(e) => setDraft((d) => ({ ...d, q: e.target.value }))}
              placeholder="Title, author or keyword"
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

        <details className="group mt-6 rounded-3xl border border-line bg-surface/70 p-5 open:pb-6 md:p-6" open={filtersOpen} onToggle={(e) => setFiltersOpen(e.currentTarget.open)}>
          <summary className="cursor-pointer list-none font-medium text-heading marker:hidden [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-2">
              Filters
              {active.length > 0 && (
                <span className="grid size-6 place-items-center rounded-full bg-primary text-xs text-primary-ink">{active.length}</span>
              )}
              <span className="text-sm font-normal text-ink-faint group-open:hidden">(show)</span>
            </span>
          </summary>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <SelectFilter
              label="Genre"
              anyLabel="Any genre"
              value={state.genre?.slug || ''}
              onChange={(v) => update({ genre: v })}
              options={GENRES.map((g) => ({ value: g.slug, label: g.label }))}
            />
            <SelectFilter
              label="Shelf"
              anyLabel="Whole catalogue"
              value={state.shelf?.slug || ''}
              onChange={(v) => update({ shelf: v })}
              options={SHELVES.map((s) => ({ value: s.slug, label: s.label }))}
            />
            <SelectFilter
              label="Language"
              anyLabel="Any language"
              value={state.lang}
              onChange={(v) => update({ lang: v })}
              options={FILTER_LANGUAGES.map((l) => ({ value: l.code, label: l.label }))}
            />
            <form
              className="flex flex-col gap-1"
              onSubmit={(e) => {
                e.preventDefault()
                update({ from: draft.from === '' ? null : draft.from, to: draft.to === '' ? null : draft.to })
              }}
            >
              <span className="text-sm text-ink-faint" id="years-label">First published</span>
              <div className="flex items-center gap-2" role="group" aria-labelledby="years-label">
                {['from', 'to'].map((k) => (
                  <input
                    key={k}
                    type="number"
                    inputMode="numeric"
                    aria-label={k === 'from' ? 'From year' : 'To year'}
                    placeholder={k === 'from' ? 'From' : 'To'}
                    value={draft[k]}
                    onChange={(e) => setDraft((d) => ({ ...d, [k]: e.target.value }))}
                    className="h-11 w-24 rounded-full border border-line-strong bg-surface px-4 text-sm text-ink focus-visible:outline-2 focus-visible:outline-focus"
                  />
                ))}
                <button
                  type="submit"
                  className="h-11 rounded-full border border-line-strong px-4 text-sm font-medium text-heading transition hover:bg-primary-wash focus-visible:outline-2 focus-visible:outline-focus"
                >
                  Apply
                </button>
              </div>
            </form>
          </div>
          {!moodFirst && <div className="mt-7 border-t border-line pt-6">{moodPicker}</div>}
        </details>

        {state.seriesRequested && (
          <p className="mt-6 rounded-2xl border border-dashed border-line-strong px-4 py-3 text-sm text-ink-soft">
            Browsing by series isn’t available from Open Library yet, so here are widely read books instead.
          </p>
        )}
        {state.shelf?.note && <p className="mt-6 text-sm text-ink-soft">{state.shelf.note}</p>}

        <div ref={resultsRef} className="mt-8 flex scroll-mt-28 flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl text-heading" aria-live="polite">
              {result.status === 'success'
                ? result.data.total === 0
                  ? 'No books found'
                  : `${formatNumber(result.data.total)} ${result.data.total === 1 ? 'book' : 'books'}`
                : 'Searching the garden…'}
            </h2>
            {isBrowseAll(state) && (
              <p className="mt-1 text-sm text-ink-soft">
                {state.sort === 'rating'
                  ? `Books with at least ${BROWSE_MIN_RATINGS} reader ratings on Open Library. Search or pick a genre to explore the whole catalogue.`
                  : `Books on at least ${BROWSE_MIN_READERS} Open Library reading lists. Search or pick a genre to explore the whole catalogue.`}
              </p>
            )}
            {active.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="Active filters">
                {active.map((a) => (
                  <li key={a.key}>
                    <button
                      type="button"
                      onClick={() => clearOne(a.key)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-primary-wash px-3 py-1 text-sm text-heading transition hover:bg-sage/60 focus-visible:outline-2 focus-visible:outline-focus"
                      aria-label={`Remove filter: ${a.label}`}
                    >
                      {a.label} <CloseIcon size={14} />
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => setSp(new URLSearchParams())}
                    className="px-2 py-1 text-sm text-ink-soft underline-offset-4 hover:text-heading hover:underline"
                  >
                    Clear all
                  </button>
                </li>
              </ul>
            )}
          </div>
          <SortSelect value={state.sort} onChange={(v) => update({ sort: v })} options={sortOptions} />
        </div>

        <div className="mt-8">
          {result.status === 'loading' || result.status === 'idle' ? (
            <BookGridSkeleton count={12} />
          ) : result.status === 'error' ? (
            <ErrorState message={result.error} onRetry={result.retry} />
          ) : result.data.books.length === 0 ? (
            <EmptyState
              title="Nothing blooms here yet"
              message="No books match all of these filters. Try removing one, or search for something broader."
              action={
                active.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSp(new URLSearchParams())}
                    className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-ink"
                  >
                    Clear all filters
                  </button>
                )
              }
            />
          ) : (
            <>
              <ul className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                {result.data.books.map((book) => (
                  <li key={book.id}>
                    <BookCard book={book} />
                  </li>
                ))}
              </ul>
              <Pagination
                className="mt-12"
                page={Math.min(state.page, totalPages || 1)}
                totalPages={totalPages}
                onPageChange={(p) => {
                  update({ page: p > 1 ? p : null }, { keepPage: true })
                  resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
              />
              <SourceNote
                source={OPEN_LIBRARY_SOURCE.name}
                url={OPEN_LIBRARY_SOURCE.url}
                note="Books, covers and reader ratings as Open Library lists them."
                className="mt-8 text-center"
              />
            </>
          )}
        </div>
      </div>
    </>
  )
}

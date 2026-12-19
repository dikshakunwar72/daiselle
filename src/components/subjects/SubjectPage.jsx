import { useState } from 'react'
import { Link } from 'react-router'
import AuthorPortrait from '@/components/authors/AuthorPortrait'
import BookCard from '@/components/books/BookCard'
import Chip, { NotAvailable } from '@/components/common/Chip'
import LiteraryMessage from '@/components/common/LiteraryMessage'
import PageHeader from '@/components/common/PageHeader'
import SectionHeading from '@/components/common/SectionHeading'
import SourceNote from '@/components/common/SourceNote'
import { BookGridSkeleton, ErrorState, Skeleton } from '@/components/common/States'
import LanguageBars from './LanguageBars'
import PublishingChart from './PublishingChart'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { OPEN_LIBRARY_SOURCE, getSubject, searchBooks } from '@/services/openLibrary'
import { isFeatureable } from '@/pages/Home/homeData'
import { formatCompact, formatNumber } from '@/utils/format'
import { cx } from '@/utils/cx'

const SHELF_SIZE = 12
const MIN_RATINGS = 25
const NEW_YEARS = 5
const TIMELESS_BEFORE = 1950

/* Related subjects that are library housekeeping, not themes. */
const NOISE = /^fiction$|fiction, general|general$|accessible book|protected daisy|in library|lending library|large type|open library|nyt:|reading level|^juvenile|^english|^american|translations? into|^\w+ language|staff picks|^ebook|award|long now|^series:|^history$|^biography$/i

function relatedThemes(subject, base) {
  const seen = new Set([subject.name.toLowerCase()])
  return subject.subjects
    .filter((s) => {
      const k = s.name.toLowerCase()
      if (s.name.length > 32 || NOISE.test(s.name) || seen.has(k)) return false
      seen.add(k)
      return true
    })
    .slice(0, 8)
    .map((s) => ({ label: s.name, query: `${base} AND subject:"${s.name.replace(/"/g, '')}"` }))
}

const shelfBooks = (data) => (data?.books || []).filter(isFeatureable).slice(0, SHELF_SIZE)

function BookGrid({ books }) {
  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-6">
      {books.map((b) => (
        <li key={b.id}>
          <BookCard book={b} />
        </li>
      ))}
    </ul>
  )
}

/** A titled row of books from one Open Library query. Hidden when the query finds nothing. */
function Shelf({ id, title, intro, params, viewAllTo, className }) {
  const result = useAsync((signal) => searchBooks({ limit: SHELF_SIZE + 4, ...params }, { signal }), [params.q, params.sort])
  const books = shelfBooks(result.data)
  if (result.status === 'success' && books.length === 0) return null
  return (
    <section aria-labelledby={id} className={cx('container-garden py-12 md:py-16', className)}>
      <SectionHeading id={id} title={title} intro={intro} viewAllTo={viewAllTo} viewAllLabel="See all in Discover" />
      {result.status === 'error' ? (
        <ErrorState message={result.error} onRetry={result.retry} className="!py-6" />
      ) : result.status !== 'success' ? (
        <BookGridSkeleton count={6} />
      ) : (
        <BookGrid books={books} />
      )}
    </section>
  )
}

/** Tabs of themes; each one loads its own shelf. */
function ThemeShelves({ themes, label }) {
  const [index, setIndex] = useState(0)
  const theme = themes[index]
  const result = useAsync((signal) => searchBooks({ q: theme.query, sort: 'readinglog', limit: SHELF_SIZE + 4 }, { signal }), [theme.query])
  const books = shelfBooks(result.data)
  const tabId = (i) => `theme-tab-${i}`

  const onKey = (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!d) return
    e.preventDefault()
    const next = (index + d + themes.length) % themes.length
    setIndex(next)
    document.getElementById(tabId(next))?.focus()
  }

  return (
    <section aria-labelledby="themes-title" className="container-garden py-12 md:py-16">
      <SectionHeading id="themes-title" title={`Explore ${label} by theme`} intro="Pick a thread and follow it." />
      <div role="tablist" aria-label="Themes" className="-mx-1 mb-8 flex gap-2 overflow-x-auto px-1 pb-2" onKeyDown={onKey}>
        {themes.map((t, i) => (
          <button
            key={t.label}
            id={tabId(i)}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-controls="theme-panel"
            tabIndex={i === index ? 0 : -1}
            onClick={() => setIndex(i)}
            className={cx(
              'shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
              i === index ? 'border-primary bg-primary text-primary-ink' : 'border-line-strong text-heading hover:bg-primary-wash',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div id="theme-panel" role="tabpanel" aria-labelledby={tabId(index)} aria-live="polite">
        {result.status === 'error' ? (
          <ErrorState message={result.error} onRetry={result.retry} className="!py-6" />
        ) : result.status !== 'success' ? (
          <BookGridSkeleton count={6} />
        ) : books.length === 0 ? (
          <p className="flex items-center gap-2 text-ink-soft">
            <NotAvailable label="Nothing here yet" /> Open Library has no books tagged with this theme.
          </p>
        ) : (
          <>
            <BookGrid books={books} />
            <p className="mt-6 text-sm text-ink-faint">
              {formatNumber(result.data.total)} books on Open Library carry this theme.
            </p>
          </>
        )}
      </div>
    </section>
  )
}

function AuthorsSection({ subject, label }) {
  const authors = subject.authors.slice(0, 12)
  if (!authors.length) return null
  return (
    <section aria-labelledby="voices-title" className="container-garden py-12 md:py-16">
      <SectionHeading id="voices-title" title={`Voices of ${label}`} intro="The authors with the most works on this shelf." />
      <ul className="grid grid-cols-3 gap-x-4 gap-y-8 sm:grid-cols-4 lg:grid-cols-6">
        {authors.map((a) => (
          <li key={a.id} className="group relative flex flex-col items-center text-center">
            <AuthorPortrait id={a.id} name={a.name} size="M" className="w-20 text-xs transition duration-500 ease-petal group-hover:-translate-y-1 sm:w-24" />
            <Link
              to={`/authors/${a.id}`}
              className="mt-4 font-display text-lg leading-tight font-semibold text-heading after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-focus"
            >
              {a.name}
            </Link>
            <span className="mt-1 text-xs text-ink-faint">
              {formatNumber(a.count)} {a.count === 1 ? 'work' : 'works'} here
            </span>
          </li>
        ))}
      </ul>
      <SourceNote source={OPEN_LIBRARY_SOURCE.name} url={subject.url} className="mt-8" />
    </section>
  )
}

function WorldsSection({ subject, label }) {
  const places = subject.places.slice(0, 14)
  const times = subject.times.slice(0, 10)
  if (!places.length && !times.length) return null
  return (
    <section aria-labelledby="worlds-title" className="container-garden py-12 md:py-16">
      <SectionHeading id="worlds-title" title="Where and when its stories happen" intro={`The places and eras readers tag most in ${label.toLowerCase()}.`} />
      <div className="grid gap-10 md:grid-cols-2">
        {places.length > 0 && (
          <div>
            <h3 className="font-sans text-sm font-semibold text-ink-soft">Places</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {places.map((p) => (
                <li key={p.name}>
                  <Chip tone="mint" size="sm">
                    {p.name}
                    <span className="font-normal text-charcoal/65 tabular-nums">{formatCompact(p.count)}</span>
                  </Chip>
                </li>
              ))}
            </ul>
          </div>
        )}
        {times.length > 0 && (
          <div>
            <h3 className="font-sans text-sm font-semibold text-ink-soft">Eras</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {times.map((t) => (
                <li key={t.name}>
                  <Chip tone="butter" size="sm">
                    {t.name}
                    <span className="font-normal text-charcoal/65 tabular-nums">{formatCompact(t.count)}</span>
                  </Chip>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <p className="mt-4 text-xs text-ink-faint">Numbers show how many works carry each tag.</p>
    </section>
  )
}

function DataSection({ subject, label }) {
  if (!subject.history.length && !subject.languages.length) return null
  return (
    <section aria-labelledby="data-title" className="border-y border-line bg-bg-alt">
      <div className="container-garden py-12 md:py-16">
        <SectionHeading id="data-title" title={`${label} through the years`} intro="When its books first appeared, and the languages they are written in." />
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-14">
          {subject.history.length > 0 && (
            <div className="rounded-2xl border border-line bg-surface p-5 md:p-6">
              <h3 className="font-sans text-sm font-semibold text-ink-soft">Works first published each year</h3>
              <PublishingChart history={subject.history} label={`${label}: works first published each year`} className="mt-4" />
            </div>
          )}
          {subject.languages.length > 0 && (
            <div className="rounded-2xl border border-line bg-surface p-5 md:p-6">
              <h3 className="font-sans text-sm font-semibold text-ink-soft">Most common languages</h3>
              <div className="mt-5">
                <LanguageBars languages={subject.languages} />
              </div>
            </div>
          )}
        </div>
        <SourceNote source={OPEN_LIBRARY_SOURCE.name} url={subject.url} note="catalogue records; recent years are still being added" className="mt-6" />
      </div>
    </section>
  )
}

function HeaderStats({ subject }) {
  if (subject.status === 'error') return null
  const s = subject.data
  const peak = s?.history.length ? s.history.reduce((a, b) => (b.count > a.count ? b : a)) : null
  const items = s
    ? [
        { label: 'Works on Open Library', value: formatNumber(s.workCount) },
        { label: 'Languages', value: s.languages.length ? formatNumber(s.languages.length) : null },
        { label: 'Busiest year', value: peak ? `${peak.year}` : null, note: peak ? `${formatNumber(peak.count)} works` : null },
      ].filter((i) => i.value)
    : []
  return (
    <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
      {s
        ? items.map((i) => (
            <div key={i.label}>
              <dt className="text-xs text-ink-faint">{i.label}</dt>
              <dd className="mt-0.5 font-display text-3xl font-semibold text-heading tabular-nums">
                {i.value}
                {i.note && <span className="ml-2 font-sans text-sm font-normal text-ink-faint">{i.note}</span>}
              </dd>
            </div>
          ))
        : [0, 1, 2].map((i) => <Skeleton key={i} className="h-14 w-28" />)}
    </dl>
  )
}

/**
 * A whole page about one Open Library subject: header with live numbers,
 * shelves (most read, themes, highest rated, new, timeless), its authors,
 * its places and eras, and how it has grown over time.
 */
export default function SubjectPage({ page, crumbs, eyebrow }) {
  useDocumentTitle(page.label)
  const subject = useAsync((signal) => getSubject(page.key, { signal }), [page.key])
  const base = `subject_key:${page.key}`
  const year = new Date().getFullYear()
  const themes = page.themes || (subject.data ? relatedThemes(subject.data, base) : [])
  const label = page.label

  return (
    <>
      <PageHeader crumbs={crumbs} eyebrow={eyebrow || page.eyebrow} title={label} intro={page.intro} message={page.message} flower={page.flower}>
        <HeaderStats subject={subject} />
      </PageHeader>

      <Shelf id="loved-title" title="Most loved" intro="The books Open Library readers shelve most." params={{ q: base, sort: 'readinglog' }} viewAllTo={page.discoverTo} />
      {themes.length > 0 && <ThemeShelves key={page.key} themes={themes} label={label.toLowerCase()} />}
      <Shelf
        id="rated-title"
        title="Highest rated"
        intro={`Rated by readers on Open Library, among books with at least ${MIN_RATINGS} ratings.`}
        params={{ q: `${base} AND ratings_count:[${MIN_RATINGS} TO *]`, sort: 'rating' }}
        className="border-y border-line bg-bg-alt"
      />
      <Shelf
        id="new-title"
        title="New voices"
        intro={`First published in the last ${NEW_YEARS} years, most read first.`}
        params={{ q: `${base} AND first_publish_year:[${year - NEW_YEARS + 1} TO ${year}]`, sort: 'readinglog' }}
      />
      <Shelf
        id="timeless-title"
        title="Timeless"
        intro={`First published before ${TIMELESS_BEFORE}, and still read today.`}
        params={{ q: `${base} AND first_publish_year:[* TO ${TIMELESS_BEFORE - 1}]`, sort: 'readinglog' }}
      />

      {subject.status === 'error' && (
        <div className="container-garden">
          <ErrorState message={subject.error} onRetry={subject.retry} className="!py-6" />
        </div>
      )}
      {subject.status === 'success' && (
        <>
          <AuthorsSection subject={subject.data} label={label} />
          <WorldsSection subject={subject.data} label={label} />
          <DataSection subject={subject.data} label={label} />
        </>
      )}

      <div className="container-garden pt-10 pb-6">
        <LiteraryMessage variant="banner" flower={page.flower}>
          {page.message}
        </LiteraryMessage>
      </div>
    </>
  )
}

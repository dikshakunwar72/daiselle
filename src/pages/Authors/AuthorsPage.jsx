import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import AuthorCard from '@/components/authors/AuthorCard'
import PageHeader from '@/components/common/PageHeader'
import Pagination from '@/components/common/Pagination'
import SectionHeading from '@/components/common/SectionHeading'
import SourceNote from '@/components/common/SourceNote'
import { SearchIcon } from '@/components/common/Icons'
import { EmptyState, ErrorState, Skeleton } from '@/components/common/States'
import { Sunflower } from '@/components/botanical/Flowers'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getAuthorsByIds, getMostReadAuthors, searchAuthors } from '@/services/openLibrary'
import { SPOTLIGHT_AUTHORS } from '@/pages/Home/homeData'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import { formatNumber } from '@/utils/format'

const PAGE_SIZE = 24
const MAX_PAGES = 40
/* Kept out of featured lists, as on the homepage. They still appear in search. */
const NOT_FEATURED = ['Adolf Hitler']

function AuthorGrid({ authors }) {
  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      {authors.map((a) => (
        <li key={a.id}>
          <AuthorCard author={a} />
        </li>
      ))}
    </ul>
  )
}

function AuthorGridSkeleton({ count = 12 }) {
  return (
    <div role="status" aria-label="Loading authors" className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex flex-col items-center" aria-hidden="true">
          <Skeleton className="aspect-[4/5] w-32 rounded-[50%] sm:w-36" />
          <Skeleton className="mt-5 h-5 w-3/4" />
          <Skeleton className="mt-2 h-3 w-1/2" />
        </div>
      ))}
    </div>
  )
}

function Shelf({ id, title, intro, result, note, skeletonCount }) {
  return (
    <section aria-labelledby={id} className="py-12 md:py-16">
      <SectionHeading id={id} title={title} intro={intro} />
      {result.status === 'error' ? (
        <ErrorState message={result.error} onRetry={result.retry} className="!py-6" />
      ) : result.status !== 'success' ? (
        <AuthorGridSkeleton count={skeletonCount} />
      ) : (
        <>
          <AuthorGrid authors={result.data} />
          <SourceNote source="Open Library" url="https://openlibrary.org/developers/api" note={note} className="mt-10" />
        </>
      )}
    </section>
  )
}

function SearchResults({ q, page, onPage }) {
  const result = useAsync((signal) => searchAuthors(q, { page, limit: PAGE_SIZE }, { signal }), [q, page])
  const totalPages = result.data ? Math.min(MAX_PAGES, Math.ceil(result.data.total / PAGE_SIZE)) : 0

  return (
    <section aria-labelledby="results-title" className="py-10 md:py-12">
      <h2 id="results-title" className="text-3xl" aria-live="polite">
        {result.status === 'success'
          ? `${formatNumber(result.data.total)} ${result.data.total === 1 ? 'author' : 'authors'} named “${q}”`
          : `Searching for “${q}”…`}
      </h2>
      <div className="mt-8">
        {result.status === 'error' ? (
          <ErrorState message={result.error} onRetry={result.retry} />
        ) : result.status !== 'success' ? (
          <AuthorGridSkeleton />
        ) : result.data.authors.length === 0 ? (
          <EmptyState
            title="No authors by that name"
            message="Check the spelling, or try a surname on its own."
            flower={Sunflower}
          />
        ) : (
          <>
            <AuthorGrid authors={result.data.authors} />
            <Pagination page={Math.min(page, totalPages || 1)} totalPages={totalPages} onPageChange={onPage} className="mt-14" />
            <SourceNote source="Open Library" url={`https://openlibrary.org/search/authors?q=${encodeURIComponent(q)}`} note="ratings and reader counts are Open Library’s own" className="mt-8" />
          </>
        )}
      </div>
    </section>
  )
}

/** /authors: search every author on Open Library, or browse featured and most-read authors. */
export default function AuthorsPage() {
  useDocumentTitle('Authors')
  const [params, setParams] = useSearchParams()
  const q = (params.get('q') || '').trim()
  const page = Math.max(1, Number.parseInt(params.get('page'), 10) || 1)
  const [draft, setDraft] = useState(q)
  useEffect(() => setDraft(q), [q])

  const featured = useAsync((signal) => getAuthorsByIds(SPOTLIGHT_AUTHORS, { signal }), [], { enabled: !q })
  const mostRead = useAsync(
    (signal) => getMostReadAuthors(24, { exclude: [...NOT_FEATURED] }, { signal }),
    [],
    { enabled: !q },
  )

  const go = (next) => {
    const p = new URLSearchParams()
    if (next.q) p.set('q', next.q)
    if (next.page > 1) p.set('page', String(next.page))
    setParams(p)
    if (next.page) window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Authors' }]}
        eyebrow="The minds behind the worlds"
        title="Authors"
        intro="Search every author in the Open Library catalogue, or start with the writers readers return to most."
        message={PAGE_MESSAGES.authors}
        flower="sunflower"
      />

      <div className="container-garden pt-10 pb-6 md:pt-14">
        <form
          role="search"
          className="flex max-w-2xl flex-col gap-3 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault()
            go({ q: draft.trim() })
          }}
        >
          <label className="relative flex-1">
            <span className="sr-only">Search authors by name</span>
            <SearchIcon size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-faint" />
            <input
              type="search"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="An author’s name, e.g. Toni Morrison"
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
        {q && (
          <button
            type="button"
            onClick={() => go({})}
            className="mt-4 text-sm font-medium text-heading underline decoration-line-strong underline-offset-4 hover:decoration-primary"
          >
            Clear search and browse authors
          </button>
        )}
      </div>

      <div className="container-garden pb-10">
        {q ? (
          <SearchResults key={q} q={q} page={page} onPage={(p) => go({ q, page: p })} />
        ) : (
          <>
            <Shelf
              id="featured-authors-title"
              title="Featured authors"
              intro="Six writers whose worlds shaped generations of readers."
              result={featured}
              skeletonCount={6}
            />
            <Shelf
              id="most-read-authors-title"
              title="Behind the most-read books"
              intro="The authors of the books Open Library readers shelve most often."
              result={mostRead}
              note="ordered by each author’s most-shelved book"
            />
          </>
        )}
      </div>
    </>
  )
}

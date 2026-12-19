import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import Breadcrumbs from '@/components/navigation/Breadcrumbs'
import LiteraryMessage from '@/components/common/LiteraryMessage'
import SearchBar from '@/components/common/SearchBar'
import Chip from '@/components/common/Chip'
import Pagination from '@/components/common/Pagination'
import SourceNote from '@/components/common/SourceNote'
import { ArrowRightIcon, QuoteIcon } from '@/components/common/Icons'
import { BookGridSkeleton, EmptyState, ErrorState, Skeleton } from '@/components/common/States'
import BookCard from '@/components/books/BookCard'
import BookCover from '@/components/books/BookCover'
import AuthorCard from '@/components/authors/AuthorCard'
import CharacterCard from '@/components/characters/CharacterCard'
import { characterPath } from '@/components/characters/characterLinks'
import AdaptationCard from '@/components/adaptations/AdaptationCard'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { coverUrl, searchAuthors, searchBooks, searchCharacterTags } from '@/services/openLibrary'
import { searchCharacters } from '@/services/wikidata'
import { coversFor, filterAdaptations, loadAdaptations } from '@/pages/Adaptations/adaptationData'
import { useShelfStore, statusLabel } from '@/store/shelfStore'
import { useJournalStore } from '@/store/journalStore'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import { formatNumber } from '@/utils/format'
import { cx } from '@/utils/cx'
import { asIsbn, bookQuery, clearRecentSearches, matchPlaces, recentSearches, rememberSearch } from './searchSources'

const TABS = [
  { value: 'all', label: 'Everything' },
  { value: 'books', label: 'Books' },
  { value: 'authors', label: 'Authors' },
  { value: 'characters', label: 'Characters' },
  { value: 'adaptations', label: 'On screen' },
]
const PAGE_SIZE = 24
const MAX_PAGES = 40

const EXAMPLES = ['Jane Austen', 'Dune', 'Sherlock Holmes', 'magical realism', '9780141439518']

/* ------------------------------------------------------------ shared bits */

function Block({ id, title, count, onMore, moreLabel, children }) {
  return (
    <section aria-labelledby={id} className="border-t border-line py-10 first:border-t-0 first:pt-2">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
        <h2 id={id} className="text-3xl">
          {title}
          {count != null && <span className="ml-3 font-sans text-base font-normal text-ink-faint tabular-nums">{formatNumber(count)}</span>}
        </h2>
        {onMore && (
          <button type="button" onClick={onMore} className="group inline-flex items-center gap-1.5 text-sm font-semibold text-heading">
            <span className="underline decoration-line-strong decoration-2 underline-offset-4 group-hover:decoration-primary">{moreLabel}</span>
            <ArrowRightIcon size={16} className="transition group-hover:translate-x-1" />
          </button>
        )}
      </div>
      {children}
    </section>
  )
}

const Nothing = ({ children }) => <p className="text-ink-soft">{children}</p>

/* --------------------------------------------------------------- sections */

function BooksResults({ q, page, compact, onMore, setPage }) {
  const isbn = asIsbn(q)
  const limit = compact ? 6 : PAGE_SIZE
  const r = useAsync((signal) => searchBooks({ q: bookQuery(q), limit, page: compact ? 1 : page }, { signal }), [q, page, compact])
  const total = r.data?.total
  const pages = total ? Math.min(MAX_PAGES, Math.ceil(total / PAGE_SIZE)) : 0
  return (
    <Block
      id="books-results"
      title={isbn ? `Books with ISBN ${isbn}` : 'Books'}
      count={total}
      onMore={compact && total > limit ? onMore : undefined}
      moreLabel={`All ${formatNumber(total)} books`}
    >
      {r.status === 'error' ? (
        <ErrorState message={r.error} onRetry={r.retry} className="!py-6" />
      ) : r.status !== 'success' ? (
        <BookGridSkeleton count={compact ? 6 : 12} />
      ) : r.data.books.length === 0 ? (
        <Nothing>{isbn ? 'Open Library has no edition with that ISBN.' : 'No books matched. Check the spelling, or try fewer words.'}</Nothing>
      ) : (
        <>
          <ul className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-6">
            {r.data.books.map((b) => (
              <li key={b.id}>
                <BookCard book={b} />
              </li>
            ))}
          </ul>
          {!compact && pages > 1 && <Pagination page={page} totalPages={pages} onPageChange={setPage} className="mt-10" />}
          {!compact && (
            <p className="mt-6 text-sm text-ink-soft">
              Want to narrow these by genre, language or year?{' '}
              <Link to={`/discover?q=${encodeURIComponent(q)}`} className="font-medium text-heading underline underline-offset-4">
                Open them in Discover
              </Link>
            </p>
          )}
        </>
      )}
    </Block>
  )
}

function AuthorsResults({ q, page, compact, onMore, setPage }) {
  const limit = compact ? 4 : PAGE_SIZE
  const r = useAsync((signal) => searchAuthors(q, { page: compact ? 1 : page, limit }, { signal }), [q, page, compact], { enabled: !asIsbn(q) })
  if (asIsbn(q)) return null
  const total = r.data?.total
  const pages = total ? Math.min(MAX_PAGES, Math.ceil(total / PAGE_SIZE)) : 0
  if (compact && r.status === 'success' && !r.data.authors.length) return null
  return (
    <Block id="authors-results" title="Authors" count={total} onMore={compact && total > limit ? onMore : undefined} moreLabel={`All ${formatNumber(total)} authors`}>
      {r.status === 'error' ? (
        <ErrorState message={r.error} onRetry={r.retry} className="!py-6" />
      ) : r.status !== 'success' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
      ) : r.data.authors.length === 0 ? (
        <Nothing>No authors matched.</Nothing>
      ) : (
        <>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {r.data.authors.map((a) => (
              <li key={a.id}>
                <AuthorCard author={a} />
              </li>
            ))}
          </ul>
          {!compact && pages > 1 && <Pagination page={page} totalPages={pages} onPageChange={setPage} className="mt-10" />}
        </>
      )}
    </Block>
  )
}

function CharactersResults({ q, compact, onMore }) {
  const skip = Boolean(asIsbn(q))
  const wd = useAsync((signal) => searchCharacters(q, { signal }), [q], { enabled: !skip })
  const tags = useAsync((signal) => searchCharacterTags(q, { signal }), [q], { enabled: !skip && !compact })
  if (skip) return null
  const list = wd.data || []
  if (compact && wd.status === 'success' && !list.length) return null
  const shown = compact ? list.slice(0, 4) : list
  return (
    <Block id="characters-results" title="Characters" count={wd.status === 'success' ? list.length : undefined} onMore={compact && list.length > 4 ? onMore : undefined} moreLabel="All characters">
      {wd.status === 'error' ? (
        <ErrorState message={wd.error} onRetry={wd.retry} className="!py-6" />
      ) : wd.status !== 'success' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-40" />)}
        </div>
      ) : shown.length === 0 ? (
        <Nothing>Wikidata lists no fictional character by that name.</Nothing>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {shown.map((c) => (
            <li key={c.id}>
              <CharacterCard character={c} />
            </li>
          ))}
        </ul>
      )}
      {!compact && tags.status === 'success' && tags.data.length > 0 && (
        <div className="mt-8">
          <h3 className="font-sans text-sm font-semibold text-ink-soft">Names tagged in Open Library books</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {tags.data.map((t) => (
              <li key={t.name}>
                <Chip tone="tulip" size="sm" to={characterPath(t.name)}>
                  {t.name} <span className="opacity-70">{t.books}</span>
                </Chip>
              </li>
            ))}
          </ul>
        </div>
      )}
      <SourceNote source="Wikidata" url="https://www.wikidata.org" note="fictional characters with a listed book" className="mt-6" />
    </Block>
  )
}

function AdaptationsResults({ q, compact, onMore }) {
  const r = useAsync(async (signal) => {
    const list = filterAdaptations((await loadAdaptations()).adaptations, { q, sort: 'known' })
    const shown = list.slice(0, compact ? 6 : 48)
    const covers = await coversFor(shown.map((a) => a.book.olid), { signal }).catch(() => new Map())
    return { total: list.length, shown, covers }
  }, [q, compact], { enabled: !asIsbn(q) })
  if (asIsbn(q)) return null
  if (compact && r.status === 'success' && !r.data.total) return null
  return (
    <Block id="screen-results" title="On screen" count={r.data?.total} onMore={compact && r.data?.total > 6 ? onMore : undefined} moreLabel="All screen versions">
      {r.status === 'error' ? (
        <ErrorState message={r.error} onRetry={r.retry} className="!py-6" />
      ) : r.status !== 'success' ? (
        <BookGridSkeleton count={6} />
      ) : r.data.total === 0 ? (
        <Nothing>No film or series in DAISELLE’s adaptation list matches.</Nothing>
      ) : (
        <>
          <ul className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-6">
            {r.data.shown.map((a) => (
              <li key={a.id}>
                <AdaptationCard adaptation={a} cover={r.data.covers.get(a.book.olid)} />
              </li>
            ))}
          </ul>
          {!compact && r.data.total > 48 && (
            <p className="mt-6 text-sm text-ink-soft">
              Showing the 48 best known.{' '}
              <Link to={`/adaptations?q=${encodeURIComponent(q)}`} className="font-medium text-heading underline underline-offset-4">
                Browse all {formatNumber(r.data.total)} on the Adaptations page
              </Link>
            </p>
          )}
        </>
      )}
    </Block>
  )
}

/** Instant matches: DAISELLE sections and the reader's own journal. */
function QuickMatches({ q }) {
  const places = matchPlaces(q)
  const saved = useShelfStore((s) => s.saved)
  const quotes = useJournalStore((s) => s.quotes)
  const needle = q.toLowerCase()
  const shelf = Object.values(saved).filter((b) => [b.title, ...b.authors].some((v) => v?.toLowerCase().includes(needle))).slice(0, 4)
  const lines = quotes.filter((x) => [x.text, x.bookTitle, x.author].some((v) => v?.toLowerCase().includes(needle))).slice(0, 2)
  if (!places.length && !shelf.length && !lines.length) return null
  return (
    <div className="grid gap-5 pb-8 md:grid-cols-2">
      {places.length > 0 && (
        <section aria-labelledby="places-results" className="rounded-card border border-line bg-surface p-5">
          <h2 id="places-results" className="font-sans text-sm font-semibold text-ink-soft">In DAISELLE</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {places.map((p) => (
              <li key={p.to}>
                <Chip tone="outline" to={p.to}>
                  {p.label} <span className="text-xs text-ink-faint">{p.kind}</span>
                </Chip>
              </li>
            ))}
          </ul>
        </section>
      )}
      {(shelf.length > 0 || lines.length > 0) && (
        <section aria-labelledby="journal-results" className="rounded-card border border-line bg-surface p-5">
          <h2 id="journal-results" className="font-sans text-sm font-semibold text-ink-soft">In your journal</h2>
          <ul className="mt-3 space-y-3">
            {shelf.map((b) => (
              <li key={b.id}>
                <Link to={`/books/${b.id}`} className="flex items-center gap-3 rounded-xl p-1 hover:bg-primary-wash">
                  <span className="w-8 shrink-0">
                    <BookCover src={coverUrl({ coverId: b.coverId }, 'S')} title={b.title} compact className="rounded" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-heading">{b.title}</span>
                    <span className="text-xs text-ink-faint">{statusLabel(b.status)}</span>
                  </span>
                </Link>
              </li>
            ))}
            {lines.map((x) => (
              <li key={x.id}>
                <Link to="/journal/quotes" className="flex gap-3 rounded-xl p-1 hover:bg-primary-wash">
                  <QuoteIcon size={16} className="mt-1 shrink-0 text-ink-faint" />
                  <span className="line-clamp-2 font-literary text-lg text-heading">“{x.text}”</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function StartHere() {
  const [recent, setRecent] = useState(recentSearches)
  return (
    <div className="grid gap-10 py-4 md:grid-cols-2">
      <section aria-labelledby="recent-title">
        <h2 id="recent-title" className="text-2xl">Recent searches</h2>
        {recent.length ? (
          <>
            <ul className="mt-4 flex flex-wrap gap-2">
              {recent.map((r) => (
                <li key={r}>
                  <Chip tone="lavender" to={`/search?q=${encodeURIComponent(r)}`}>{r}</Chip>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                clearRecentSearches()
                setRecent([])
              }}
              className="mt-4 text-sm text-ink-soft underline underline-offset-4 hover:text-heading"
            >
              Clear recent searches
            </button>
          </>
        ) : (
          <p className="mt-3 text-ink-soft">Your searches will be remembered here, in this browser only.</p>
        )}
      </section>
      <section aria-labelledby="try-title">
        <h2 id="try-title" className="text-2xl">Try searching for</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {EXAMPLES.map((e) => (
            <li key={e}>
              <Chip tone="outline" to={`/search?q=${encodeURIComponent(e)}`}>
                {asIsbn(e) ? `ISBN ${e}` : e}
              </Chip>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-ink-soft">
          You can search by title, author, character, film, subject or a 10- or 13-digit ISBN.
        </p>
      </section>
    </div>
  )
}

/* ------------------------------------------------------------------- page */

/** /search?q=&type=&page= */
export default function SearchPage() {
  const [sp, setSp] = useSearchParams()
  const q = (sp.get('q') || '').trim()
  const type = TABS.some((t) => t.value === sp.get('type')) ? sp.get('type') : 'all'
  const page = Math.max(1, parseInt(sp.get('page'), 10) || 1)
  useDocumentTitle(q ? `“${q}” · Search` : 'Search')

  useEffect(() => {
    if (q) rememberSearch(q)
  }, [q])

  const set = (changes) => {
    const next = new URLSearchParams(sp)
    for (const [k, v] of Object.entries(changes)) {
      if (!v || v === 'all' || v === 1) next.delete(k)
      else next.set(k, String(v))
    }
    setSp(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const tabTo = (t) => () => set({ type: t, page: null })
  const setPage = (p) => set({ page: p })
  const compact = type === 'all'
  const show = (t) => type === 'all' || type === t
  const resultsKey = useMemo(() => `${q}|${type}`, [q, type])

  return (
    <>
      <header className="border-b border-line">
        <div className="container-garden pt-8 pb-8">
          <Breadcrumbs items={[{ label: 'Search' }]} />
          <h1 className="mt-8 text-5xl md:text-6xl">{q ? <>Results for “{q}”</> : 'Search the garden'}</h1>
          {!q && (
            <LiteraryMessage flower="lavender" className="mt-5">
              {PAGE_MESSAGES.search}
            </LiteraryMessage>
          )}
          <SearchBar key={q} size="lg" defaultValue={q} autoFocus={!q} className="mt-8 max-w-3xl" />
          {q && (
            <div role="tablist" aria-label="What to show" className="mt-8 -mb-px flex gap-1 overflow-x-auto">
              {TABS.map((t) => {
                const active = t.value === type
                return (
                  <button
                    key={t.value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={tabTo(t.value)}
                    className={cx(
                      'shrink-0 rounded-t-xl border-b-2 px-4 py-2.5 text-sm font-medium transition',
                      active ? 'border-primary text-heading' : 'border-transparent text-ink-soft hover:text-heading',
                    )}
                  >
                    {t.label}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </header>

      <div className="container-garden py-10" key={resultsKey}>
        {!q ? (
          <StartHere />
        ) : (
          <>
            {type === 'all' && <QuickMatches q={q} />}
            {show('books') && <BooksResults q={q} page={page} compact={compact} onMore={tabTo('books')} setPage={setPage} />}
            {show('authors') && <AuthorsResults q={q} page={page} compact={compact} onMore={tabTo('authors')} setPage={setPage} />}
            {show('characters') && <CharactersResults q={q} compact={compact} onMore={tabTo('characters')} />}
            {show('adaptations') && <AdaptationsResults q={q} compact={compact} onMore={tabTo('adaptations')} />}
            {asIsbn(q) && type !== 'all' && type !== 'books' && (
              <EmptyState title="ISBNs belong to books" message="Switch to Books to see the edition with this number." />
            )}
            <SourceNote source="Open Library" url="https://openlibrary.org" note="books and authors" className="mt-4" />
          </>
        )}
      </div>
    </>
  )
}

import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import BookCover from '@/components/books/BookCover'
import BookCard from '@/components/books/BookCard'
import Breadcrumbs from '@/components/navigation/Breadcrumbs'
import Chip, { NotAvailable } from '@/components/common/Chip'
import LiteraryMessage from '@/components/common/LiteraryMessage'
import SectionHeading from '@/components/common/SectionHeading'
import SourceNote from '@/components/common/SourceNote'
import { BookmarkIcon, ExternalIcon, FilmIcon } from '@/components/common/Icons'
import { RatingBreakdown, RatingSourceCard, StarRating } from '@/components/common/Rating'
import { BookGridSkeleton, EmptyState, ErrorState, Skeleton } from '@/components/common/States'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import {
  OPEN_LIBRARY_SOURCE,
  coverUrl,
  getAuthorWorks,
  getWork,
  getWorkEditions,
  getWorkIdForEdition,
  getWorkRatings,
  searchBooks,
} from '@/services/openLibrary'
import { WIKIDATA_SOURCE, getWorkAdaptations } from '@/services/wikidata'
import { useShelfStore } from '@/store/shelfStore'
import { toast } from '@/store/toastStore'
import { languageName } from '@/utils/languages'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import { formatCompact, formatNumber } from '@/utils/format'
import { cx } from '@/utils/cx'

const VALID_ID = /^OL\d+[WM]$/

/* Library housekeeping tags that say nothing about the story itself. */
const NOISE = /accessible book|protected daisy|in library|lending library|large type|open library|nyt:|reading level|^fiction$|fiction, general|general$|^\w+ language|translations into|long now|staff picks|award winner|^collectible|^ebook/i

/* Characters and places get their own section, so they're left out of the subject chips. */
const TAGGED = /fictitious character|imaginary place|\(fictitious|\(imaginary/i

function meaningfulSubjects(subjects, title = '') {
  const seen = new Set()
  return subjects.filter((s) => {
    const k = s.toLowerCase()
    if (s.length >= 48 || NOISE.test(s) || TAGGED.test(s) || k === title.toLowerCase() || seen.has(k)) return false
    seen.add(k)
    return true
  })
}

const extLink =
  'inline-flex items-center gap-1 font-medium text-heading underline decoration-line-strong underline-offset-4 transition hover:decoration-primary'

/* ----------------------------------------------------------------- pieces */

function MetaItem({ label, children }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-ink-faint">{label}</dt>
      <dd className="mt-0.5 font-medium text-heading">{children ?? <NotAvailable />}</dd>
    </div>
  )
}

function SaveToShelf({ book }) {
  const saved = useShelfStore((s) => Boolean(s.saved[book.id]))
  const toggleSaved = useShelfStore((s) => s.toggleSaved)
  return (
    <button
      type="button"
      aria-pressed={saved}
      onClick={() => {
        const now = toggleSaved(book)
        toast[now ? 'success' : 'info'](now ? 'Saved to your shelf' : 'Removed from your shelf', book.title)
      }}
      className={cx(
        'inline-flex h-12 items-center gap-2 rounded-full px-5 font-medium shadow-soft transition duration-300 ease-petal hover:-translate-y-0.5',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
        saved ? 'bg-primary text-primary-ink' : 'bg-primary text-primary-ink hover:brightness-105',
      )}
    >
      <BookmarkIcon size={18} filled={saved} />
      {saved ? 'On your shelf' : 'Save to shelf'}
    </button>
  )
}

function ShareButton({ title }) {
  const share = async () => {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({ title, url })
      } catch {
        /* the reader closed the share sheet */
      }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      toast.success('Link copied', title)
    } catch {
      toast.error('Couldn’t copy the link', 'Copy it from the address bar instead.')
    }
  }
  return (
    <button
      type="button"
      onClick={share}
      className="inline-flex h-12 items-center rounded-full border border-line-strong px-5 font-medium text-heading transition hover:bg-primary-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      Share
    </button>
  )
}

function RatingSummary({ ratings }) {
  if (ratings.status !== 'success') return <Skeleton className="h-6 w-56" />
  const r = ratings.data
  if (r.average == null) {
    return (
      <p className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
        <NotAvailable label="No reader ratings yet" /> on {r.source}
      </p>
    )
  }
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <StarRating value={r.average} size={18} />
      <span className="font-semibold text-heading">{r.average.toFixed(2)}</span>
      <span className="text-sm text-ink-soft">
        from {formatNumber(r.ratingsCount)} {r.ratingsCount === 1 ? 'rating' : 'ratings'} on {r.source}
      </span>
    </p>
  )
}

function Section({ id, title, intro, children, className }) {
  return (
    <section aria-labelledby={id} className={cx('container-garden py-12 md:py-16', className)}>
      <SectionHeading id={id} title={title} intro={intro} />
      {children}
    </section>
  )
}

/* --------------------------------------------------------------- sections */

function AboutSection({ book }) {
  const paragraphs = book.description ? book.description.split(/\n\s*\n|\n/).filter((p) => p.trim()) : []
  return (
    <Section id="about-title" title="About this book">
      <div className="max-w-3xl">
        {paragraphs.length ? (
          <div className="space-y-4 text-lg leading-relaxed text-ink">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        ) : (
          <p className="flex flex-wrap items-center gap-2 text-ink-soft">
            <NotAvailable /> Open Library has no description for this book yet.
          </p>
        )}
        {book.links.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {book.links.slice(0, 4).map((l) => (
              <li key={l.url}>
                <a href={l.url} target="_blank" rel="noopener noreferrer" className={extLink}>
                  {l.title} <ExternalIcon size={13} />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        )}
        <SourceNote source={OPEN_LIBRARY_SOURCE.name} url={book.url} />
      </div>
    </Section>
  )
}

function WorldSection({ book }) {
  const groups = [
    { label: 'Characters', items: book.people, tone: 'tulip', to: (p) => `/characters?name=${encodeURIComponent(p)}` },
    { label: 'Places', items: book.places, tone: 'mint' },
    { label: 'Times', items: book.times, tone: 'butter' },
  ].filter((g) => g.items.length)
  if (!groups.length) return null
  return (
    <Section id="world-title" title="Inside the story" intro="The people, places and times Open Library readers have tagged in this book.">
      <div className="grid gap-8 md:grid-cols-3">
        {groups.map((g) => (
          <div key={g.label}>
            <h3 className="font-sans text-sm font-semibold text-ink-soft">{g.label}</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {g.items.slice(0, 14).map((item) => (
                <li key={item}>
                  <Chip tone={g.tone} size="sm" to={g.to?.(item)}>
                    {item}
                  </Chip>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  )
}

function RatingsSection({ ratings }) {
  return (
    <Section
      id="ratings-title"
      title="Ratings & reviews"
      intro="Only real ratings from named sources. Nothing here is estimated."
      className="border-y border-line bg-bg-alt"
    >
      {ratings.status === 'error' ? (
        <ErrorState message={ratings.error} onRetry={ratings.retry} className="!py-6" />
      ) : ratings.status !== 'success' ? (
        <Skeleton className="h-48 w-full" />
      ) : (
        <div className="grid gap-5 md:grid-cols-[minmax(0,18rem)_1fr_minmax(0,18rem)]">
          <RatingSourceCard rating={ratings.data} />
          <div className="rounded-2xl border border-line bg-surface p-5">
            <h3 className="font-sans text-sm font-semibold text-ink-soft">How Open Library readers rated it</h3>
            <RatingBreakdown counts={ratings.data.counts} source={ratings.data.source} className="mt-4" />
          </div>
          <article className="flex flex-col rounded-2xl border border-line bg-surface p-5">
            <h3 className="font-sans text-sm font-semibold text-ink-soft">Written reviews</h3>
            <NotAvailable className="mt-3 self-start" />
            <p className="mt-3 text-sm text-ink-soft">
              Open Library doesn’t publish written reviews. Reviews from DAISELLE readers will appear here once accounts open.
            </p>
          </article>
        </div>
      )}
    </Section>
  )
}

const SCREEN_PREVIEW = 9

function ScreenSection({ adaptations }) {
  const [showAll, setShowAll] = useState(false)
  const list = adaptations.data || []
  const shown = showAll ? list : list.slice(0, SCREEN_PREVIEW)
  return (
    <Section id="screen-title" title="On screen" intro="Films and series based on this book, as listed on Wikidata.">
      {adaptations.status === 'error' ? (
        <ErrorState message={adaptations.error} onRetry={adaptations.retry} className="!py-6" />
      ) : adaptations.status !== 'success' ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : adaptations.data.length === 0 ? (
        <p className="flex flex-wrap items-center gap-2 text-ink-soft">
          <NotAvailable label="None listed" /> Wikidata has no screen adaptations linked to this book.
        </p>
      ) : (
        <>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((a) => (
              <li key={a.id}>
                <a
                  href={a.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full gap-4 rounded-2xl border border-line bg-surface p-4 transition duration-300 ease-petal hover:-translate-y-0.5 hover:shadow-soft focus-visible:outline-2 focus-visible:outline-focus"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-lavender/50 text-heading">
                    <FilmIcon size={18} />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-lg leading-tight font-semibold text-heading group-hover:underline">{a.title}</span>
                    <span className="mt-1 block text-sm text-ink-soft">
                      {a.type ? a.type.charAt(0).toUpperCase() + a.type.slice(1) : 'Adaptation'}
                      {a.year ? `, ${a.year}` : ''}
                    </span>
                    {a.directors && <span className="mt-0.5 block text-xs text-ink-faint">Directed by {a.directors}</span>}
                  </span>
                  <span className="sr-only">(opens Wikidata in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
          {list.length > SCREEN_PREVIEW && (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              aria-expanded={showAll}
              className="mt-5 rounded-full border border-line-strong px-5 py-2.5 text-sm font-medium text-heading transition hover:bg-primary-wash focus-visible:outline-2 focus-visible:outline-focus"
            >
              {showAll ? 'Show fewer' : `Show all ${list.length} adaptations`}
            </button>
          )}
          <SourceNote source={WIKIDATA_SOURCE.name} url={WIKIDATA_SOURCE.url} note="community-maintained; years show when listed" />
        </>
      )}
    </Section>
  )
}

function EditionsSection({ book, editions }) {
  if (editions.status === 'error') return null
  return (
    <Section
      id="editions-title"
      title="Editions"
      intro={
        editions.status === 'success'
          ? `${formatNumber(editions.data.total)} editions on Open Library. Here are the most recent with publication details.`
          : undefined
      }
    >
      {editions.status !== 'success' ? (
        <Skeleton className="h-64 w-full" />
      ) : editions.data.editions.length === 0 ? (
        <p className="flex items-center gap-2 text-ink-soft">
          <NotAvailable /> No edition details are listed yet.
        </p>
      ) : (
        <>
          <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
            {editions.data.editions.map((e) => (
              <li key={e.id} className="flex gap-4 p-4">
                <div className="w-12 shrink-0">
                  <BookCover src={coverUrl({ coverId: e.coverId }, 'S')} title={e.title} compact className="rounded-md" />
                </div>
                <div className="min-w-0 flex-1">
                  <a href={e.url} target="_blank" rel="noopener noreferrer" className="font-medium text-heading hover:underline">
                    {e.title}
                    <span className="sr-only"> (opens Open Library in a new tab)</span>
                  </a>
                  <p className="mt-1 text-sm text-ink-soft">
                    {[e.publisher, e.date, e.format, e.pages && `${formatNumber(e.pages)} pages`, e.languages.map(languageName).join(', ')]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  {e.isbn && <p className="mt-0.5 text-xs text-ink-faint tabular-nums">ISBN {e.isbn}</p>}
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm">
            <a href={`${book.url}/editions`} target="_blank" rel="noopener noreferrer" className={extLink}>
              See every edition on Open Library <ExternalIcon size={13} />
            </a>
          </p>
        </>
      )}
    </Section>
  )
}

function ShelfOfBooks({ id, title, intro, result, exclude, viewAllTo, viewAllLabel }) {
  const books = (result.data?.books || []).filter((b) => b.id !== exclude).slice(0, 6)
  if (result.status === 'error' || (result.status === 'success' && books.length === 0)) return null
  return (
    <section aria-labelledby={id} className="container-garden py-12 md:py-16">
      <SectionHeading id={id} title={title} intro={intro} viewAllTo={viewAllTo} viewAllLabel={viewAllLabel} />
      {result.status !== 'success' ? (
        <BookGridSkeleton />
      ) : (
        <ul className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-6">
          {books.map((b) => (
            <li key={b.id}>
              <BookCard book={b} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/* ------------------------------------------------------------------- page */

function BookView({ book }) {
  useDocumentTitle(book.title)
  const ratings = useAsync((signal) => getWorkRatings(book.key, { signal }), [book.key])
  const editions = useAsync((signal) => getWorkEditions(book.id, 8, { signal }), [book.id])
  const adaptations = useAsync((signal) => getWorkAdaptations(book.id, { signal }), [book.id])
  const firstAuthor = book.authorKeys[0]
  const byAuthor = useAsync((signal) => getAuthorWorks(firstAuthor, 7, { signal }), [firstAuthor], { enabled: Boolean(firstAuthor) })
  const topics = meaningfulSubjects(book.subjects, book.title)
  const similarSubject = topics[0] || null
  const similar = useAsync(
    (signal) => searchBooks({ q: `subject:"${similarSubject}"`, sort: 'readinglog', limit: 8 }, { signal }),
    [similarSubject],
    { enabled: Boolean(similarSubject) },
  )

  const author = book.authors[0]
  const shelves = book.shelves
  const shelfLine = shelves
    ? [
        shelves.wantToRead && `${formatCompact(shelves.wantToRead)} want to read`,
        shelves.reading && `${formatCompact(shelves.reading)} reading now`,
        shelves.read && `${formatCompact(shelves.read)} have read it`,
      ].filter(Boolean)
    : []

  return (
    <article>
      <header className="relative overflow-hidden border-b border-line">
        <div className="container-garden pt-8 pb-12 md:pb-16">
          <Breadcrumbs items={[{ label: 'Discover', to: '/discover' }, { label: book.title }]} />
          <div className="mt-8 grid gap-10 md:grid-cols-[minmax(0,16rem)_1fr] lg:grid-cols-[minmax(0,19rem)_1fr] lg:gap-14">
            <div className="mx-auto w-full max-w-60 md:mx-0 md:max-w-none">
              <div className="md:sticky md:top-28">
                <BookCover src={coverUrl({ coverId: book.coverId }, 'L')} title={book.title} author={author} loading="eager" className="shadow-lift" />
              </div>
            </div>

            <div className="min-w-0">
              <h1 className="text-4xl leading-[1.05] md:text-6xl">{book.title}</h1>
              {book.subtitle && <p className="mt-3 font-literary text-2xl text-ink-soft">{book.subtitle}</p>}
              <p className="mt-4 text-lg text-ink-soft">
                {book.authors.length ? (
                  <>
                    by{' '}
                    {book.authors.slice(0, 3).map((name, i) => (
                      <span key={name}>
                        {i > 0 && ', '}
                        {book.authorKeys[i] ? (
                          <Link to={`/authors/${book.authorKeys[i]}`} className="font-medium text-heading underline decoration-line-strong underline-offset-4 hover:decoration-primary">
                            {name}
                          </Link>
                        ) : (
                          name
                        )}
                      </span>
                    ))}
                  </>
                ) : (
                  'Author not listed'
                )}
              </p>

              <div className="mt-6">
                <RatingSummary ratings={ratings} />
                {shelfLine.length > 0 && (
                  <p className="mt-2 text-sm text-ink-soft">
                    {shelfLine.join(' · ')} <span className="text-ink-faint">on Open Library</span>
                  </p>
                )}
              </div>

              <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 rounded-2xl border border-line bg-surface/70 p-5 sm:grid-cols-4">
                <MetaItem label="First published">{book.year}</MetaItem>
                <MetaItem label="Editions">{book.editionCount != null ? formatNumber(book.editionCount) : null}</MetaItem>
                <MetaItem label="Typical length">{book.pagesMedian ? `${formatNumber(book.pagesMedian)} pages` : null}</MetaItem>
                <MetaItem label="Languages">
                  {book.languages.length ? (
                    <span title={book.languages.map(languageName).join(', ')}>
                      {book.languages.length === 1 ? languageName(book.languages[0]) : `${book.languages.length} languages`}
                    </span>
                  ) : null}
                </MetaItem>
              </dl>

              <div className="mt-8 flex flex-wrap gap-3">
                <SaveToShelf book={book} />
                <a
                  href={book.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-5 font-medium text-heading transition hover:bg-primary-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  Open Library <ExternalIcon size={15} />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
                <ShareButton title={book.title} />
              </div>

              {topics.length > 0 && (
                <ul className="mt-8 flex flex-wrap gap-2" aria-label="Subjects">
                  {topics.slice(0, 10).map((s) => (
                    <li key={s}>
                      <Chip tone="outline" size="sm" to={`/discover?subject=${encodeURIComponent(s)}`}>
                        {s}
                      </Chip>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </header>

      <AboutSection book={book} />
      <WorldSection book={book} />
      <RatingsSection ratings={ratings} />
      <ScreenSection adaptations={adaptations} />
      <EditionsSection book={book} editions={editions} />
      {firstAuthor && (
        <ShelfOfBooks
          id="by-author-title"
          title={`More by ${author || 'this author'}`}
          result={byAuthor}
          exclude={book.id}
          viewAllTo={`/authors/${firstAuthor}`}
          viewAllLabel="Author profile"
        />
      )}
      {similarSubject && (
        <ShelfOfBooks
          id="similar-title"
          title="Readers also explore"
          intro={`Popular books about ${similarSubject.toLowerCase()}.`}
          result={similar}
          exclude={book.id}
          viewAllTo={`/discover?subject=${encodeURIComponent(similarSubject)}`}
        />
      )}

      <div className="container-garden pt-4 pb-6">
        <LiteraryMessage variant="banner" flower="lily">
          {PAGE_MESSAGES.bookDetail}
        </LiteraryMessage>
      </div>
    </article>
  )
}

function BookSkeleton() {
  return (
    <div className="container-garden pt-8 pb-16" role="status" aria-label="Loading book">
      <Skeleton className="h-4 w-48" />
      <div className="mt-8 grid gap-10 md:grid-cols-[minmax(0,16rem)_1fr] lg:grid-cols-[minmax(0,19rem)_1fr] lg:gap-14">
        <Skeleton className="mx-auto aspect-[2/3] w-full max-w-60 md:max-w-none" />
        <div className="space-y-4">
          <Skeleton className="h-14 w-4/5" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="mt-8 h-24 w-full" />
        </div>
      </div>
    </div>
  )
}

function NotFoundBook() {
  useDocumentTitle('Book not found')
  return (
    <div className="container-garden py-20">
      <EmptyState
        title="We couldn’t find that book"
        message="The link may be mistyped, or the book has moved on Open Library. Try searching for it instead."
        action={
          <Link to="/discover" className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-ink">
            Discover books
          </Link>
        }
      />
    </div>
  )
}

/** /books/:id. Accepts Open Library work ids (…W) and edition ids (…M). */
export default function BookPage() {
  const params = useParams()
  const id = (params.id || '').toUpperCase()
  const navigate = useNavigate()
  const valid = VALID_ID.test(id)
  const isEdition = id.endsWith('M')

  const edition = useAsync((signal) => getWorkIdForEdition(id, { signal }), [id], { enabled: valid && isEdition })
  const work = useAsync((signal) => getWork(id, { signal }), [id], { enabled: valid && !isEdition })

  const redirect = isEdition ? edition.data : work.data?.redirectTo
  useEffect(() => {
    if (redirect) navigate(`/books/${redirect}`, { replace: true })
  }, [redirect, navigate])

  if (!valid || (isEdition && edition.status === 'success' && !edition.data)) return <NotFoundBook />
  if (isEdition) return edition.status === 'error' ? <NotFoundBook /> : <BookSkeleton />
  if (work.status === 'error') {
    return /does not exist/i.test(work.error) ? (
      <NotFoundBook />
    ) : (
      <div className="container-garden py-20">
        <ErrorState message={work.error} onRetry={work.retry} />
      </div>
    )
  }
  if (work.status !== 'success' || work.data.redirectTo) return <BookSkeleton />
  return <BookView key={work.data.id} book={work.data} />
}

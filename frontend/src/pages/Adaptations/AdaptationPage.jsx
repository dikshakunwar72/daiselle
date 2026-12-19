import { useState } from 'react'
import { Link, useParams } from 'react-router'
import TmdbNotice from '@/components/adaptations/TmdbNotice'
import BookCover from '@/components/books/BookCover'
import Breadcrumbs from '@/components/navigation/Breadcrumbs'
import Chip, { NotAvailable } from '@/components/common/Chip'
import LiteraryMessage from '@/components/common/LiteraryMessage'
import SectionHeading from '@/components/common/SectionHeading'
import SourceNote from '@/components/common/SourceNote'
import { ExternalIcon, FilmIcon } from '@/components/common/Icons'
import { StarRating } from '@/components/common/Rating'
import { EmptyState, ErrorState, Skeleton } from '@/components/common/States'
import { Tulip } from '@/components/botanical/Flowers'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { OPEN_LIBRARY_SOURCE, coverUrl, getWork } from '@/services/openLibrary'
import { TMDB_SOURCE, getTmdbTitle, useTmdbEnabled } from '@/services/tmdb'
import { WIKIDATA_SOURCE, getAdaptation, getWorkAdaptations } from '@/services/wikidata'
import { languageName } from '@/utils/languages'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import { formatNumber } from '@/utils/format'
import { cx } from '@/utils/cx'

const QID = /^Q\d+$/
const capitalise = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)
const extLink =
  'inline-flex items-center gap-1 font-medium text-heading underline decoration-line-strong underline-offset-4 transition hover:decoration-primary'

function Section({ id, title, intro, children, className }) {
  return (
    <section aria-labelledby={id} className={cx('container-garden py-12 md:py-16', className)}>
      <SectionHeading id={id} title={title} intro={intro} />
      {children}
    </section>
  )
}

function Rated({ rating }) {
  if (!rating) return <NotAvailable />
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      <StarRating value={(rating.average / rating.scale) * 5} size={14} />
      <span className="font-semibold text-heading tabular-nums">
        {rating.average.toFixed(1)}
        <span className="font-normal text-ink-faint">/{rating.scale}</span>
      </span>
      <span className="text-xs text-ink-faint">
        {formatNumber(rating.count)} ratings, {rating.source}
      </span>
    </span>
  )
}

/* ---------------------------------------------------------------- header */

function ScreenFrame({ poster, title }) {
  const [failed, setFailed] = useState(false)
  if (poster && !failed) {
    return <img src={poster} alt={`Poster for ${title}`} onError={() => setFailed(true)} className="aspect-[2/3] w-full rounded-2xl object-cover shadow-lift" />
  }
  // a quiet film frame, never a stand-in poster
  return (
    <div className="relative grid aspect-[2/3] w-full place-items-center overflow-hidden rounded-2xl bg-[#1f2a23] text-[#f3eee2] shadow-lift dark:bg-[#141b16]">
      <div className="absolute inset-y-0 left-1.5 flex flex-col justify-around opacity-25" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => <span key={i} className="h-3 w-2 rounded-sm bg-[#f3eee2]" />)}
      </div>
      <div className="absolute inset-y-0 right-1.5 flex flex-col justify-around opacity-25" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => <span key={i} className="h-3 w-2 rounded-sm bg-[#f3eee2]" />)}
      </div>
      <div className="px-8 text-center">
        <FilmIcon size={28} className="mx-auto opacity-70" />
        <p className="mt-3 font-display text-xl leading-tight font-semibold">{title}</p>
        <p className="mt-2 text-xs text-[#a8a394]">No poster available</p>
      </div>
    </div>
  )
}

function Face({ label, to, href, media, title, line, sub }) {
  return (
    <div className="flex flex-col">
      <p className="eyebrow">{label}</p>
      <div className="mt-4 w-full max-w-60">{media}</div>
      <h2 className="mt-5 text-3xl leading-tight md:text-4xl">
        {to ? (
          <Link to={to} className="hover:underline">
            {title}
          </Link>
        ) : href ? (
          <a href={href} target="_blank" rel="noopener noreferrer" className="hover:underline">
            {title}
          </a>
        ) : (
          title
        )}
      </h2>
      {line && <p className="mt-2 text-lg text-ink-soft">{line}</p>}
      {sub && <p className="mt-1 text-sm text-ink-faint">{sub}</p>}
    </div>
  )
}

/* Wikidata doesn't always name the book's author; Open Library usually does. */
const authorOf = (a, book) => a.books[0]?.author || book.data?.authors?.[0] || null

function Header({ a, book, tmdb }) {
  const src = a.books[0]
  const author = authorOf(a, book)
  const bookYear = book.data?.year
  const gap = bookYear && a.year ? a.year - bookYear : null
  return (
    <header className="relative overflow-hidden border-b border-line">
      <div className="container-garden pt-8 pb-12 md:pb-16">
        <Breadcrumbs items={[{ label: 'Adaptations', to: '/adaptations' }, { label: a.title }]} />
        <h1 className="sr-only">
          {a.title} and the book it adapts{src ? `, ${src.title}` : ''}
        </h1>
        <div className="mt-10 grid items-start gap-10 md:grid-cols-[1fr_auto_1fr] md:gap-8">
          {src ? (
            <Face
              label="The book"
              to={src.olid ? `/books/${src.olid}` : null}
              media={
                book.status === 'loading' ? (
                  <Skeleton className="aspect-[2/3] w-full rounded-2xl" />
                ) : (
                  <BookCover
                    src={coverUrl({ coverId: book.data?.coverId, olid: src.olid?.endsWith('M') ? src.olid : null }, 'L')}
                    title={src.title}
                    author={author}
                    loading="eager"
                    className="shadow-lift"
                  />
                )
              }
              title={src.title}
              line={author ? `by ${author}` : null}
              sub={bookYear ? `First published ${bookYear}` : null}
            />
          ) : (
            <div className="flex flex-col">
              <p className="eyebrow">The book</p>
              <p className="mt-4 flex items-center gap-2 text-ink-soft">
                <NotAvailable /> Wikidata doesn’t name the book.
              </p>
            </div>
          )}

          {/* the bridge between page and screen */}
          <div className="flex items-center justify-center md:h-full md:flex-col md:pt-24" aria-hidden={gap == null}>
            <Tulip size={70} className="animate-sway-slow origin-bottom" aria-hidden="true" />
            {gap != null && gap >= 0 && (
              <p className="ml-3 text-center md:mt-3 md:ml-0">
                <span className="block font-display text-4xl font-semibold text-heading tabular-nums">{gap}</span>
                <span className="text-xs text-ink-faint">{gap === 1 ? 'year' : 'years'} from page to screen</span>
              </p>
            )}
          </div>

          <Face
            label="On screen"
            href={tmdb.data?.url || a.url}
            media={tmdb.status === 'loading' ? <Skeleton className="aspect-[2/3] w-full rounded-2xl" /> : <ScreenFrame poster={tmdb.data?.posterLarge} title={a.title} />}
            title={a.title}
            line={[capitalise(a.kind), a.releaseLabel].filter(Boolean).join(', ')}
            sub={a.directors.length ? `Directed by ${a.directors.join(' & ')}` : null}
          />
        </div>
      </div>
    </header>
  )
}

/* ------------------------------------------------------------ comparison */

function Comparison({ a, book, tmdb }) {
  const tmdbOn = useTmdbEnabled()
  const b = book.data
  const t = tmdb.data
  const length = a.runtime || t?.runtime
  const rows = [
    { label: 'First released', book: b?.year, screen: a.releaseLabel },
    { label: 'Created by', book: authorOf(a, book), screen: a.directors.join(', ') || null },
    {
      label: 'Length',
      book: b?.pagesMedian ? `About ${formatNumber(b.pagesMedian)} pages` : null,
      screen: t?.seasons ? `${t.seasons} ${t.seasons === 1 ? 'season' : 'seasons'}` : length ? `${length} minutes` : null,
    },
    { label: 'Reader & audience rating', book: <Rated rating={b?.rating} />, screen: tmdbOn && tmdb.status === 'loading' ? <Skeleton className="h-5 w-32" /> : <Rated rating={t?.rating} /> },
    {
      label: 'Language',
      book: b?.languages?.length ? (b.languages.length === 1 ? languageName(b.languages[0]) : `${b.languages.length} languages`) : null,
      screen: a.languages.join(', ') || null,
    },
  ]
  return (
    <Section id="compare-title" title="Side by side" intro="The same story, measured two ways." className="border-b border-line">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[34rem] border-separate border-spacing-0 text-left">
          <caption className="sr-only">Comparison of the book and the screen adaptation</caption>
          <thead>
            <tr className="text-sm text-ink-faint">
              <th scope="col" className="w-48 pb-3 font-normal">
                <span className="sr-only">Detail</span>
              </th>
              <th scope="col" className="pb-3 font-semibold text-heading">
                The book
              </th>
              <th scope="col" className="pb-3 font-semibold text-heading">
                The screen
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label}>
                <th scope="row" className="border-t border-line py-4 pr-4 align-top text-sm font-normal text-ink-faint">
                  {r.label}
                </th>
                <td className="border-t border-line py-4 pr-6 align-top text-ink">{book.status === 'loading' ? <Skeleton className="h-5 w-28" /> : r.book ?? <NotAvailable />}</td>
                <td className="border-t border-line py-4 align-top text-ink">{r.screen ?? <NotAvailable />}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs text-ink-faint">
        Book details and ratings from Open Library; screen details from Wikidata
        {tmdbOn ? '; audience score from TMDB' : ''}. Ratings use each source’s own scale.
      </p>
    </Section>
  )
}

/* ---------------------------------------------------------------- screen */

function ScreenDetails({ a, tmdb }) {
  const [allAwards, setAllAwards] = useState(false)
  const synopsis = tmdb.data?.overview
  const groups = [
    { label: 'Starring', items: a.cast.slice(0, 16), tone: 'lavender' },
    { label: 'Screenplay', items: a.writers, tone: 'peach' },
    { label: 'Genres', items: tmdb.data?.genres?.length ? tmdb.data.genres : a.genres.slice(0, 8), tone: 'mint' },
    { label: 'Made in', items: a.countries, tone: 'butter' },
  ].filter((g) => g.items.length)
  const awards = allAwards ? a.awards : a.awards.slice(0, 6)
  return (
    <Section id="screen-title" title="About the adaptation">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
        <div className="max-w-2xl">
          {tmdb.data?.tagline && <p className="font-literary text-2xl text-ink-soft">“{tmdb.data.tagline}”</p>}
          {synopsis ? (
            <p className="mt-4 text-lg leading-relaxed text-ink">{synopsis}</p>
          ) : a.description ? (
            <p className="text-lg text-ink">{capitalise(a.description)}.</p>
          ) : (
            <p className="flex items-center gap-2 text-ink-soft">
              <NotAvailable /> No synopsis is available.
            </p>
          )}
          <div className="mt-8 space-y-6">
            {groups.map((g) => (
              <div key={g.label}>
                <h3 className="font-sans text-sm font-semibold text-ink-soft">{g.label}</h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {g.items.map((i) => (
                    <li key={i}>
                      <Chip tone={g.tone} size="sm">
                        {i}
                      </Chip>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-sans text-sm font-semibold text-ink-soft">Awards</h3>
          {a.awards.length ? (
            <>
              <p className="mt-1 font-display text-4xl font-semibold text-heading tabular-nums">{a.awards.length}</p>
              <ul className="mt-3 space-y-2 text-sm text-ink">
                {awards.map((w) => (
                  <li key={w} className="border-t border-line pt-2">
                    {w}
                  </li>
                ))}
              </ul>
              {a.awards.length > 6 && (
                <button
                  type="button"
                  onClick={() => setAllAwards((v) => !v)}
                  aria-expanded={allAwards}
                  className="mt-3 text-sm font-medium text-heading underline decoration-line-strong underline-offset-4"
                >
                  {allAwards ? 'Show fewer' : `Show all ${a.awards.length}`}
                </button>
              )}
            </>
          ) : (
            <p className="mt-2 flex items-center gap-2 text-sm text-ink-soft">
              <NotAvailable label="None listed" /> on Wikidata
            </p>
          )}

          <h3 className="mt-10 font-sans text-sm font-semibold text-ink-soft">Find it elsewhere</h3>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <li>
              <a href={a.url} target="_blank" rel="noopener noreferrer" className={extLink}>
                Wikidata <ExternalIcon size={13} />
              </a>
            </li>
            {a.imdb && (
              <li>
                <a href={`https://www.imdb.com/title/${a.imdb}/`} target="_blank" rel="noopener noreferrer" className={extLink}>
                  IMDb <ExternalIcon size={13} />
                </a>
              </li>
            )}
            {a.tmdb && (
              <li>
                <a href={`${TMDB_SOURCE.url}/${a.tmdb.type}/${a.tmdb.id}`} target="_blank" rel="noopener noreferrer" className={extLink}>
                  TMDB <ExternalIcon size={13} />
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <SourceNote source={WIKIDATA_SOURCE.name} url={a.url} note="cast, crew, countries and awards are community-maintained" className="mt-10" />
      <TmdbNotice className="mt-1" />
    </Section>
  )
}

function BookAbout({ a, book }) {
  const src = a.books[0]
  if (!src?.olid || book.status === 'error') return null
  const paragraphs = (book.data?.description || '').split(/\n\s*\n|\n/).filter((p) => p.trim()).slice(0, 2)
  return (
    <Section id="book-title" title="About the book" className="border-y border-line bg-bg-alt">
      <div className="max-w-3xl">
        {book.status === 'loading' ? (
          <Skeleton className="h-28 w-full" />
        ) : paragraphs.length ? (
          <div className="space-y-4 text-lg leading-relaxed text-ink">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        ) : (
          <p className="flex items-center gap-2 text-ink-soft">
            <NotAvailable /> Open Library has no description for this book yet.
          </p>
        )}
        <Link to={`/books/${src.olid}`} className="mt-6 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-ink shadow-soft hover:brightness-105">
          Open the book’s page
        </Link>
        <SourceNote source={OPEN_LIBRARY_SOURCE.name} url={`${OPEN_LIBRARY_SOURCE.url}/works/${src.olid}`} />
      </div>
    </Section>
  )
}

function OtherVersions({ a }) {
  const olid = a.books.find((b) => b.olid?.endsWith('W'))?.olid
  const others = useAsync((signal) => getWorkAdaptations(olid, { signal }), [olid], { enabled: Boolean(olid) })
  const list = (others.data || []).filter((o) => o.id !== a.id)
  if (!olid || others.status === 'error' || (others.status === 'success' && !list.length)) return null
  return (
    <Section id="others-title" title="Other screen versions" intro="The same book, told again by other filmmakers.">
      {others.status !== 'success' ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.slice(0, 12).map((o) => (
            <li key={o.id}>
              <Link
                to={`/adaptations/${o.id}`}
                className="group flex h-full gap-4 rounded-2xl border border-line bg-surface p-4 transition duration-300 ease-petal hover:-translate-y-0.5 hover:shadow-soft focus-visible:outline-2 focus-visible:outline-focus"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-lavender/50 text-heading">
                  <FilmIcon size={18} />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-lg leading-tight font-semibold text-heading group-hover:underline">{o.title}</span>
                  <span className="mt-1 block text-sm text-ink-soft">
                    {capitalise(o.type)}
                    {o.year ? `, ${o.year}` : ''}
                  </span>
                  {o.directors && <span className="mt-0.5 block text-xs text-ink-faint">Directed by {o.directors}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Section>
  )
}

/* ------------------------------------------------------------------ page */

function AdaptationView({ a }) {
  useDocumentTitle(`${a.title}: book vs. screen`)
  const olid = a.books[0]?.olid
  const workId = olid?.endsWith('W') ? olid : null
  const book = useAsync((signal) => getWork(workId, { signal }), [workId], { enabled: Boolean(workId) })
  const tmdbOn = useTmdbEnabled()
  const tmdb = useAsync((signal) => getTmdbTitle(a.tmdb, { signal }), [a.tmdb?.id, tmdbOn], { enabled: tmdbOn && Boolean(a.tmdb) })
  return (
    <article>
      <Header a={a} book={book} tmdb={tmdb} />
      <Comparison a={a} book={book} tmdb={tmdb} />
      <ScreenDetails a={a} tmdb={tmdb} />
      <BookAbout a={a} book={book} />
      <OtherVersions a={a} />
      <div className="container-garden pt-4 pb-6">
        <LiteraryMessage variant="banner" flower="tulip">
          {PAGE_MESSAGES.comparison}
        </LiteraryMessage>
      </div>
    </article>
  )
}

function NotFound() {
  useDocumentTitle('Adaptation not found')
  return (
    <div className="container-garden py-20">
      <EmptyState
        title="We couldn’t find that adaptation"
        message="The link may be mistyped. Browse every adaptation instead."
        flower={Tulip}
        action={
          <Link to="/adaptations" className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-ink">
            All adaptations
          </Link>
        }
      />
    </div>
  )
}

/** /adaptations/:id, where id is the film's or series' Wikidata id (Q…). */
export default function AdaptationPage() {
  const { id = '' } = useParams()
  const valid = QID.test(id)
  const a = useAsync((signal) => getAdaptation(id, { signal }), [id], { enabled: valid })
  if (!valid || (a.status === 'success' && !a.data)) return <NotFound />
  if (a.status === 'error') {
    return (
      <div className="container-garden py-20">
        <ErrorState message={a.error} onRetry={a.retry} />
      </div>
    )
  }
  if (a.status !== 'success') {
    return (
      <div className="container-garden pt-8 pb-16" role="status" aria-label="Loading adaptation">
        <Skeleton className="h-4 w-48" />
        <div className="mt-10 grid gap-10 md:grid-cols-[1fr_auto_1fr]">
          <Skeleton className="aspect-[2/3] w-full max-w-60" />
          <Skeleton className="size-16 rounded-full" />
          <Skeleton className="aspect-[2/3] w-full max-w-60" />
        </div>
      </div>
    )
  }
  return <AdaptationView key={a.data.id} a={a.data} />
}

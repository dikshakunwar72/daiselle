import { useEffect } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import AuthorPortrait from '@/components/authors/AuthorPortrait'
import { lifeSpan } from '@/components/authors/AuthorCard'
import BookCard from '@/components/books/BookCard'
import CharacterCard from '@/components/characters/CharacterCard'
import Breadcrumbs from '@/components/navigation/Breadcrumbs'
import Chip, { NotAvailable } from '@/components/common/Chip'
import LiteraryMessage from '@/components/common/LiteraryMessage'
import Pagination from '@/components/common/Pagination'
import SectionHeading from '@/components/common/SectionHeading'
import SourceNote from '@/components/common/SourceNote'
import { ExternalIcon } from '@/components/common/Icons'
import { StarRating } from '@/components/common/Rating'
import { BookGridSkeleton, EmptyState, ErrorState, Skeleton } from '@/components/common/States'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { OPEN_LIBRARY_SOURCE, getAuthorProfile, getAuthorStats, getAuthorWorksPage } from '@/services/openLibrary'
import { WIKIDATA_SOURCE, getAuthorCharacters, getAuthorFacts } from '@/services/wikidata'
import { toast } from '@/store/toastStore'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import { formatCompact, formatNumber } from '@/utils/format'
import { cx } from '@/utils/cx'

const VALID_ID = /^OL\d+A$/
const WORKS_PER_PAGE = 18
const MAX_PAGES = 30

const WORK_SORTS = [
  { value: 'readinglog', label: 'Most read' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'new', label: 'Newest first' },
  { value: 'old', label: 'Oldest first' },
]

/* Library housekeeping tags, not themes. */
const NOISE = /accessible book|protected daisy|in library|lending library|large type|open library|nyt:|reading level|^fiction$|fiction, general|general$|^\w+ language|translations? into|staff picks|^ebook|^series:|, fiction$/i

function cleanSubjects(subjects) {
  const seen = new Set()
  return subjects.filter((s) => {
    const k = s.toLowerCase()
    if (s.length > 40 || NOISE.test(s) || seen.has(k)) return false
    seen.add(k)
    return true
  })
}

const extLink =
  'inline-flex items-center gap-1 font-medium text-heading underline decoration-line-strong underline-offset-4 transition hover:decoration-primary'
const ghostButton =
  'inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-5 font-medium text-heading transition hover:bg-primary-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'

function Section({ id, title, intro, children, className, aside, viewAllTo, viewAllLabel }) {
  return (
    <section aria-labelledby={id} className={cx('container-garden py-12 md:py-16', className)}>
      <SectionHeading id={id} title={title} intro={intro} viewAllTo={viewAllTo} viewAllLabel={viewAllLabel} />
      {aside}
      {children}
    </section>
  )
}

function Stat({ label, children }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-ink-faint">{label}</dt>
      <dd className="mt-0.5 font-medium text-heading">{children ?? <NotAvailable />}</dd>
    </div>
  )
}

async function share(title) {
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

/* ---------------------------------------------------------------- header */

function AuthorHeader({ author, stats, facts }) {
  const life = lifeSpan(author.birthDate, author.deathDate)
  const birthplace = facts.data?.find((f) => f.prop === 'P19')?.values[0]
  const s = stats.data
  return (
    <header className="relative overflow-hidden border-b border-line">
      <div className="container-garden pt-8 pb-12 md:pb-16">
        <Breadcrumbs items={[{ label: 'Authors', to: '/authors' }, { label: author.name }]} />
        <div className="mt-10 grid items-start gap-10 md:grid-cols-[minmax(0,15rem)_1fr] lg:grid-cols-[minmax(0,18rem)_1fr] lg:gap-16">
          <AuthorPortrait id={author.id} name={author.name} size="L" loading="eager" className="mx-auto w-52 text-2xl md:w-full" />

          <div className="min-w-0">
            <p className="eyebrow">Author</p>
            <h1 className="mt-3 text-5xl leading-[1.02] md:text-7xl">{author.name}</h1>
            {author.fullerName && <p className="mt-3 font-literary text-xl text-ink-soft">{author.fullerName}</p>}
            {(author.birthDate || author.deathDate) && (
              <p className="mt-4 text-lg text-ink-soft">
                {[author.birthDate, author.deathDate].filter(Boolean).join(' – ')}
                {birthplace && <span className="text-ink-faint">, born in {birthplace}</span>}
              </p>
            )}
            {!life && !birthplace && <p className="mt-4 text-sm text-ink-faint">Life dates not listed.</p>}

            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 rounded-2xl border border-line bg-surface/70 p-5 sm:grid-cols-4">
              {stats.status !== 'success' && stats.status !== 'error' ? (
                [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-10" />)
              ) : (
                <>
                  <Stat label="Works on Open Library">{s?.workCount != null ? formatNumber(s.workCount) : null}</Stat>
                  <Stat label="Readers who shelved them">{s?.readers ? formatCompact(s.readers) : null}</Stat>
                  <Stat label="Average rating">
                    {s?.rating ? (
                      <span className="inline-flex flex-wrap items-center gap-x-2" title={`${formatNumber(s.rating.count)} ratings on ${s.rating.source}`}>
                        <StarRating value={s.rating.average} size={13} />
                        {s.rating.average.toFixed(2)}
                      </span>
                    ) : null}
                  </Stat>
                  <Stat label="Best-known work">{s?.topWork ? <span className="font-literary text-lg italic">{s.topWork}</span> : null}</Stat>
                </>
              )}
            </dl>
            {s?.rating && (
              <p className="mt-2 text-xs text-ink-faint">
                Rating from {formatNumber(s.rating.count)} reader ratings across their books on {s.rating.source}.
              </p>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              <a href={author.url} target="_blank" rel="noopener noreferrer" className={ghostButton}>
                Open Library <ExternalIcon size={15} />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              {author.wikipedia && (
                <a href={author.wikipedia} target="_blank" rel="noopener noreferrer" className={ghostButton}>
                  Wikipedia <ExternalIcon size={15} />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
              <button type="button" onClick={() => share(author.name)} className={ghostButton}>
                Share
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

/* -------------------------------------------------------------- sections */

function BiographySection({ author, stats }) {
  const paragraphs = author.bio
    ? author.bio
        .split(/\n\s*\n|\n/)
        .map((p) => p.trim())
        .filter((p) => p && !p.startsWith('>'))
    : []
  const subjects = cleanSubjects(stats.data?.topSubjects || [])
  return (
    <Section id="bio-title" title="Life & work">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:gap-16">
        <div className="max-w-3xl">
          {paragraphs.length ? (
            <div className="space-y-4 text-lg leading-relaxed text-ink">
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          ) : (
            <p className="flex flex-wrap items-center gap-2 text-ink-soft">
              <NotAvailable /> Open Library has no biography for this author yet.
            </p>
          )}
          {author.links.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {author.links.slice(0, 5).map((l) => (
                <li key={l.url}>
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className={extLink}>
                    {l.title} <ExternalIcon size={13} />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
          <SourceNote source={OPEN_LIBRARY_SOURCE.name} url={author.url} note="biography" />
        </div>

        <div className="space-y-8">
          {subjects.length > 0 && (
            <div>
              <h3 className="font-sans text-sm font-semibold text-ink-soft">Writes about</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {subjects.slice(0, 8).map((s) => (
                  <li key={s}>
                    <Chip tone="outline" size="sm" to={`/discover?subject=${encodeURIComponent(s)}`}>
                      {s}
                    </Chip>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {author.alternateNames.length > 0 && (
            <div>
              <h3 className="font-sans text-sm font-semibold text-ink-soft">Also published as</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{author.alternateNames.slice(0, 10).join(', ')}</p>
            </div>
          )}
        </div>
      </div>
    </Section>
  )
}

function FactsSection({ author, facts }) {
  if (!author.wikidata || facts.status === 'error') return null
  if (facts.status === 'success' && facts.data.length === 0) return null
  return (
    <Section id="facts-title" title="At a glance" intro="Facts recorded on Wikidata." className="border-y border-line bg-bg-alt">
      {facts.status !== 'success' ? (
        <Skeleton className="h-40 w-full" />
      ) : (
        <>
          <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {facts.data.map((f) => (
              <div key={f.prop} className="border-t border-line pt-4">
                <dt className="text-sm text-ink-faint">{f.label}</dt>
                <dd className="mt-1 text-ink">
                  {f.values.slice(0, 8).join(', ')}
                  {f.values.length > 8 && <span className="text-ink-faint">, and {f.values.length - 8} more</span>}
                </dd>
              </div>
            ))}
          </dl>
          <SourceNote source={WIKIDATA_SOURCE.name} url={`https://www.wikidata.org/wiki/${author.wikidata}`} note="community-maintained" className="mt-8" />
        </>
      )}
    </Section>
  )
}

function WorksSection({ author }) {
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Number.parseInt(params.get('page'), 10) || 1)
  const sort = WORK_SORTS.some((s) => s.value === params.get('sort')) ? params.get('sort') : 'readinglog'
  const works = useAsync(
    (signal) => getAuthorWorksPage(author.id, { page, sort, limit: WORKS_PER_PAGE }, { signal }),
    [author.id, page, sort],
  )
  const totalPages = works.data ? Math.min(MAX_PAGES, Math.ceil(works.data.total / WORKS_PER_PAGE)) : 0

  const update = (next) => {
    const p = new URLSearchParams(params)
    Object.entries(next).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)))
    setParams(p, { preventScrollReset: true })
    document.getElementById('works-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <Section
      id="works-title"
      title="Books"
      intro={works.status === 'success' ? `${formatNumber(works.data.total)} works on Open Library.` : undefined}
      aside={
        <label className="-mt-4 mb-8 flex items-center gap-3 text-sm text-ink-soft">
          Sort by
          <select
            value={sort}
            onChange={(e) => update({ sort: e.target.value === 'readinglog' ? null : e.target.value, page: null })}
            className="h-10 rounded-full border border-line-strong bg-surface px-4 text-ink focus-visible:outline-2 focus-visible:outline-focus"
          >
            {WORK_SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      }
    >
      {works.status === 'error' ? (
        <ErrorState message={works.error} onRetry={works.retry} className="!py-6" />
      ) : works.status !== 'success' ? (
        <BookGridSkeleton count={12} />
      ) : works.data.books.length === 0 ? (
        <p className="flex items-center gap-2 text-ink-soft">
          <NotAvailable /> No works are listed for this author yet.
        </p>
      ) : (
        <>
          <ul className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-6">
            {works.data.books.map((b) => (
              <li key={b.id}>
                <BookCard book={b} />
              </li>
            ))}
          </ul>
          <Pagination
            page={Math.min(page, totalPages || 1)}
            totalPages={totalPages}
            onPageChange={(p) => update({ page: p > 1 ? String(p) : null })}
            className="mt-12"
          />
        </>
      )}
    </Section>
  )
}

function CharactersSection({ author }) {
  const characters = useAsync((signal) => getAuthorCharacters(author.wikidata, { limit: 9, signal }), [author.wikidata], {
    enabled: Boolean(author.wikidata),
  })
  if (!author.wikidata || characters.status === 'error') return null
  if (characters.status === 'success' && characters.data.length === 0) return null
  return (
    <Section
      id="characters-title"
      title="Characters they brought to life"
      intro="Fictional people from their books, as listed on Wikidata."
      viewAllTo="/characters"
      viewAllLabel="All characters"
    >
      {characters.status !== 'success' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : (
        <>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {characters.data.map((c) => (
              <li key={c.id}>
                <CharacterCard character={c} />
              </li>
            ))}
          </ul>
          <SourceNote source={WIKIDATA_SOURCE.name} url={`https://www.wikidata.org/wiki/${author.wikidata}`} note="community-maintained" className="mt-6" />
        </>
      )}
    </Section>
  )
}

/* ------------------------------------------------------------------ page */

function AuthorView({ author }) {
  useDocumentTitle(author.name)
  const stats = useAsync((signal) => getAuthorStats(author.id, { signal }), [author.id])
  const facts = useAsync((signal) => getAuthorFacts(author.wikidata, { signal }), [author.wikidata], { enabled: Boolean(author.wikidata) })
  return (
    <article>
      <AuthorHeader author={author} stats={stats} facts={facts} />
      <BiographySection author={author} stats={stats} />
      <FactsSection author={author} facts={facts} />
      <WorksSection author={author} />
      <CharactersSection author={author} />
      <div className="container-garden pt-4 pb-6">
        <LiteraryMessage variant="banner" flower="sunflower">
          {PAGE_MESSAGES.authors}
        </LiteraryMessage>
      </div>
    </article>
  )
}

function AuthorSkeleton() {
  return (
    <div className="container-garden pt-8 pb-16" role="status" aria-label="Loading author">
      <Skeleton className="h-4 w-48" />
      <div className="mt-10 grid gap-10 md:grid-cols-[minmax(0,15rem)_1fr] lg:grid-cols-[minmax(0,18rem)_1fr] lg:gap-16">
        <Skeleton className="mx-auto aspect-[4/5] w-52 rounded-[50%] md:w-full" />
        <div className="space-y-4">
          <Skeleton className="h-16 w-3/4" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="mt-8 h-24 w-full" />
        </div>
      </div>
    </div>
  )
}

function NotFoundAuthor() {
  useDocumentTitle('Author not found')
  return (
    <div className="container-garden py-20">
      <EmptyState
        title="We couldn’t find that author"
        message="The link may be mistyped, or the record has moved on Open Library. Try searching by name."
        action={
          <Link to="/authors" className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-ink">
            Search authors
          </Link>
        }
      />
    </div>
  )
}

/** /authors/:id, where id is an Open Library author id such as OL21594A. */
export default function AuthorPage() {
  const params = useParams()
  const id = (params.id || '').toUpperCase()
  const navigate = useNavigate()
  const valid = VALID_ID.test(id)
  const author = useAsync((signal) => getAuthorProfile(id, { signal }), [id], { enabled: valid })

  const redirect = author.data?.redirectTo
  useEffect(() => {
    if (redirect) navigate(`/authors/${redirect}`, { replace: true })
  }, [redirect, navigate])

  if (!valid) return <NotFoundAuthor />
  if (author.status === 'error') {
    return /does not exist/i.test(author.error) ? (
      <NotFoundAuthor />
    ) : (
      <div className="container-garden py-20">
        <ErrorState message={author.error} onRetry={author.retry} />
      </div>
    )
  }
  if (author.status !== 'success' || redirect) return <AuthorSkeleton />
  return <AuthorView key={author.data.id} author={author.data} />
}

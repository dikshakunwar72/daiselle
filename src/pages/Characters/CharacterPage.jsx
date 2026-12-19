import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import BookCard from '@/components/books/BookCard'
import { characterPath } from '@/components/characters/characterLinks'
import Breadcrumbs from '@/components/navigation/Breadcrumbs'
import Chip, { NotAvailable } from '@/components/common/Chip'
import LiteraryMessage from '@/components/common/LiteraryMessage'
import Pagination from '@/components/common/Pagination'
import SectionHeading from '@/components/common/SectionHeading'
import SourceNote from '@/components/common/SourceNote'
import { BookIcon, ExternalIcon, FilmIcon, MaskIcon } from '@/components/common/Icons'
import { BookGridSkeleton, EmptyState, ErrorState, Skeleton } from '@/components/common/States'
import { FLOWERS } from '@/components/botanical/Flowers'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { OPEN_LIBRARY_SOURCE, getCharacterCompany, getCharacterWorksPage } from '@/services/openLibrary'
import { WIKIDATA_SOURCE, getCharacter } from '@/services/wikidata'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import { formatNumber } from '@/utils/format'
import { cx } from '@/utils/cx'

const QID = /^Q\d+$/
const WORKS_PER_PAGE = 12
const MAX_PAGES = 30
const OLID = /^OL\d+[WM]$/

const capitalise = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)
const flowerFor = (name = '') => FLOWERS[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % FLOWERS.length]

/**
 * A Wikidata record found by name is only trusted when one of its books is
 * also among the Open Library books tagged with that name, so "Lily" from
 * a novel is never confused with a "Lily" from an opera.
 */
function pickCharacter(rows, workIds, pinned) {
  if (!rows?.length) return null
  if (pinned) return rows[0]
  const ids = new Set(workIds)
  return rows.find((r) => r.works.some((w) => w.olid && ids.has(w.olid))) || null
}

function Section({ id, title, intro, children, className }) {
  return (
    <section aria-labelledby={id} className={cx('container-garden py-12 md:py-16', className)}>
      <SectionHeading id={id} title={title} intro={intro} />
      {children}
    </section>
  )
}

/* ---------------------------------------------------------------- header */

function Portrait({ image, name }) {
  const [failed, setFailed] = useState(false)
  const { Component: Flower } = flowerFor(name)
  if (!image || failed) {
    return (
      <div className="relative mx-auto hidden aspect-[3/4] w-full max-w-72 place-items-center rounded-t-full rounded-b-3xl bg-primary-wash md:grid" aria-hidden="true">
        <Flower size={150} className="animate-sway-slow origin-bottom" />
      </div>
    )
  }
  return (
    <figure className="mx-auto w-full max-w-72">
      <img
        src={image.src}
        alt={`Illustration: ${image.caption}`}
        loading="eager"
        onError={() => setFailed(true)}
        className="aspect-[3/4] w-full rounded-t-full rounded-b-3xl object-cover shadow-lift"
      />
      <figcaption className="mt-3 text-center text-xs text-ink-faint">
        {image.caption}.{' '}
        <a href={image.page} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-heading">
          Wikimedia Commons
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </figcaption>
    </figure>
  )
}

function CharacterHeader({ name, character, company }) {
  const total = company.data?.total
  return (
    <header className="relative overflow-hidden border-b border-line">
      <div className="container-garden pt-8 pb-12 md:pb-16">
        <Breadcrumbs items={[{ label: 'Characters', to: '/characters' }, { label: character?.name || name }]} />
        <div className="mt-10 grid items-start gap-10 md:grid-cols-[1fr_minmax(0,18rem)] lg:gap-16">
          <div className="min-w-0">
            {character ? (
              <Chip tone="lavender" size="sm">
                <MaskIcon size={14} /> Fictional character
              </Chip>
            ) : (
              <Chip tone="outline" size="sm">
                <BookIcon size={14} /> Tagged in Open Library books
              </Chip>
            )}
            <h1 className="mt-4 text-5xl leading-[1.02] md:text-7xl">{character?.name || name}</h1>
            {character?.description && <p className="mt-4 max-w-2xl font-literary text-2xl text-ink-soft">{capitalise(character.description)}</p>}
            {character?.creators.length > 0 && (
              <p className="mt-4 text-lg text-ink-soft">
                Created by{' '}
                {character.creators.map((c, i) => (
                  <span key={c}>
                    {i > 0 && (i === character.creators.length - 1 ? ' and ' : ', ')}
                    <Link
                      to={`/authors?q=${encodeURIComponent(c)}`}
                      className="font-medium text-heading underline decoration-line-strong underline-offset-4 hover:decoration-primary"
                    >
                      {c}
                    </Link>
                  </span>
                ))}
              </p>
            )}

            <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-5 rounded-2xl border border-line bg-surface/70 p-5 sm:grid-cols-3">
              <div>
                <dt className="text-xs text-ink-faint">Books tagged on Open Library</dt>
                <dd className="mt-0.5 font-medium text-heading">
                  {company.status === 'success' ? formatNumber(total) : company.status === 'error' ? <NotAvailable /> : <Skeleton className="h-5 w-12" />}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-faint">Wikipedia languages</dt>
                <dd className="mt-0.5 font-medium text-heading">{character?.wikipedias ? formatNumber(character.wikipedias) : <NotAvailable />}</dd>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <dt className="text-xs text-ink-faint">Story world</dt>
                <dd className="mt-0.5 font-medium text-heading">{character?.universe.length ? character.universe.join(', ') : <NotAvailable />}</dd>
              </div>
            </dl>

            {character && (
              <p className="mt-6 text-sm">
                <a
                  href={character.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-heading underline decoration-line-strong underline-offset-4 hover:decoration-primary"
                >
                  This character on Wikidata <ExternalIcon size={13} />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </p>
            )}
          </div>

          <Portrait image={character?.image} name={character?.name || name} />
        </div>
      </div>
    </header>
  )
}

/* -------------------------------------------------------------- sections */

function OriginSection({ character }) {
  const works = character.works.slice(0, 12)
  if (!works.length) return null
  return (
    <Section id="origin-title" title="Appears in" intro="The works Wikidata lists for this character.">
      <ul className="flex flex-wrap gap-2">
        {works.map((w) => (
          <li key={w.title}>
            {w.olid && OLID.test(w.olid) ? (
              <Chip tone="peach" to={`/books/${w.olid}`}>
                <BookIcon size={14} /> {w.title}
              </Chip>
            ) : (
              <Chip tone="outline">{w.title}</Chip>
            )}
          </li>
        ))}
      </ul>
      <SourceNote source={WIKIDATA_SOURCE.name} url={character.url} note="linked titles open the book’s page" />
    </Section>
  )
}

function BooksSection({ name }) {
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Number.parseInt(params.get('page'), 10) || 1)
  const works = useAsync((signal) => getCharacterWorksPage(name, { page, limit: WORKS_PER_PAGE }, { signal }), [name, page])
  const totalPages = works.data ? Math.min(MAX_PAGES, Math.ceil(works.data.total / WORKS_PER_PAGE)) : 0
  if (works.status === 'success' && works.data.total === 0) return null

  return (
    <Section
      id="books-title"
      title={`Books featuring ${name}`}
      intro={works.status === 'success' ? `${formatNumber(works.data.total)} on Open Library, most read first.` : undefined}
      className="border-y border-line bg-bg-alt"
    >
      {works.status === 'error' ? (
        <ErrorState message={works.error} onRetry={works.retry} className="!py-6" />
      ) : works.status !== 'success' ? (
        <BookGridSkeleton />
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
            onPageChange={(p) => {
              const next = new URLSearchParams(params)
              if (p > 1) next.set('page', String(p))
              else next.delete('page')
              setParams(next, { preventScrollReset: true })
              document.getElementById('books-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }}
            className="mt-12"
          />
          <SourceNote
            source={OPEN_LIBRARY_SOURCE.name}
            url={`https://openlibrary.org/search?q=${encodeURIComponent(`person:"${name}"`)}`}
            note="books readers tagged with this character"
          />
        </>
      )}
    </Section>
  )
}

function PortrayedSection({ character }) {
  if (!character.portrayedBy.length) return null
  return (
    <Section id="portrayed-title" title="Brought to the screen and stage by" intro="Performers Wikidata lists for this role.">
      <ul className="flex flex-wrap gap-2">
        {character.portrayedBy.slice(0, 20).map((p) => (
          <li key={p}>
            <Chip tone="lavender">
              <FilmIcon size={14} /> {p}
            </Chip>
          </li>
        ))}
      </ul>
      <SourceNote source={WIKIDATA_SOURCE.name} url={character.url} note="community-maintained" />
    </Section>
  )
}

function CompanySection({ name, company }) {
  if (company.status !== 'success') return null
  const { people, places } = company.data
  if (!people.length && !places.length) return null
  return (
    <Section id="company-title" title="In good company" intro={`Who and where readers tagged alongside ${name}.`}>
      <div className="grid gap-10 md:grid-cols-2">
        {people.length > 0 && (
          <div>
            <h3 className="font-sans text-sm font-semibold text-ink-soft">Often on the same pages</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {people.map((p) => (
                <li key={p.name}>
                  <Chip tone="tulip" size="sm" to={characterPath(p.name)}>
                    {p.name}
                  </Chip>
                </li>
              ))}
            </ul>
          </div>
        )}
        {places.length > 0 && (
          <div>
            <h3 className="font-sans text-sm font-semibold text-ink-soft">Places in their stories</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {places.map((p) => (
                <li key={p.name}>
                  <Chip tone="mint" size="sm">
                    {p.name}
                  </Chip>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <SourceNote source={OPEN_LIBRARY_SOURCE.name} url={OPEN_LIBRARY_SOURCE.url} note="tags on the most-read books featuring this character" />
    </Section>
  )
}

/* ------------------------------------------------------------------ page */

function CharacterSkeleton() {
  return (
    <div className="container-garden pt-8 pb-16" role="status" aria-label="Loading character">
      <Skeleton className="h-4 w-48" />
      <div className="mt-10 grid gap-10 md:grid-cols-[1fr_minmax(0,18rem)] lg:gap-16">
        <div className="space-y-4">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-16 w-3/4" />
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="mt-8 h-20 w-full" />
        </div>
        <Skeleton className="mx-auto aspect-[3/4] w-full max-w-72 rounded-t-full" />
      </div>
    </div>
  )
}

/** /characters/:name, with an optional ?wd=Q… to pin the exact Wikidata character. */
export default function CharacterPage() {
  const params = useParams()
  const [search] = useSearchParams()
  const name = (params.name || '').trim()
  const wd = search.get('wd')
  const pinned = QID.test(wd || '') ? wd : null

  const company = useAsync((signal) => getCharacterCompany(name, { signal }), [name], { enabled: Boolean(name) })
  const wiki = useAsync((signal) => getCharacter(pinned ? { id: pinned } : { name }, { signal }), [name, pinned], { enabled: Boolean(name) })
  const character = pickCharacter(wiki.data, company.data?.workIds || [], Boolean(pinned))
  useDocumentTitle(character?.name || name || 'Character')

  // wait for both sources: the Wikidata match is only trusted once the tagged books are known
  const waiting = company.status === 'loading' || wiki.status === 'loading'
  if (waiting) return <CharacterSkeleton />
  if (company.status === 'error' && !character) {
    return (
      <div className="container-garden py-20">
        <ErrorState message={company.error} onRetry={() => (company.retry(), wiki.retry())} />
      </div>
    )
  }
  if (!character && !company.data?.total) {
    return (
      <div className="container-garden py-20">
        <EmptyState
          title="We couldn’t find this character"
          message="No book on Open Library is tagged with that name, and Wikidata has no matching character."
          action={
            <Link to={`/characters?q=${encodeURIComponent(name)}`} className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-ink">
              Search characters
            </Link>
          }
        />
      </div>
    )
  }

  const shown = character?.name || name
  return (
    <article>
      <CharacterHeader name={name} character={character} company={company} />
      {character && <OriginSection character={character} />}
      <BooksSection name={name} />
      {character && <PortrayedSection character={character} />}
      <CompanySection name={shown} company={company} />
      <div className="container-garden pt-4 pb-6">
        <LiteraryMessage variant="banner" flower="tulip">
          {PAGE_MESSAGES.characters}
        </LiteraryMessage>
      </div>
    </article>
  )
}

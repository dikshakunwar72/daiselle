import { useEffect, useState } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import CharacterCard from '@/components/characters/CharacterCard'
import { characterPath } from '@/components/characters/characterLinks'
import Chip from '@/components/common/Chip'
import PageHeader from '@/components/common/PageHeader'
import SectionHeading from '@/components/common/SectionHeading'
import SourceNote from '@/components/common/SourceNote'
import { SearchIcon } from '@/components/common/Icons'
import { EmptyState, ErrorState, Skeleton } from '@/components/common/States'
import { Tulip } from '@/components/botanical/Flowers'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { searchCharacterTags } from '@/services/openLibrary'
import { WIKIDATA_SOURCE, getFamousCharacters, searchCharacters } from '@/services/wikidata'
import { SPOTLIGHT_CHARACTERS } from '@/pages/Home/homeData'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import { formatNumber } from '@/utils/format'

const BATCH = 24
const FLOWER_TONE = { daisy: 'butter', sunflower: 'sunflower', lavender: 'lavender', lily: 'peach', tulip: 'tulip' }

function CardGrid({ characters }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {characters.map((c) => (
        <li key={c.id}>
          <CharacterCard character={c} />
        </li>
      ))}
    </ul>
  )
}

function CardGridSkeleton({ count = 6 }) {
  return (
    <div role="status" aria-label="Loading characters" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className="h-36" />
      ))}
    </div>
  )
}

/** Wikidata's best-known fictional characters, loaded in batches. */
function FamousCharacters() {
  const [batches, setBatches] = useState(1)
  const [extra, setExtra] = useState([])
  const first = useAsync((signal) => getFamousCharacters({ limit: BATCH, signal }), [])
  const more = useAsync(
    (signal) => getFamousCharacters({ limit: BATCH, offset: batches * BATCH - BATCH, signal }),
    [batches],
    { enabled: batches > 1 },
  )

  useEffect(() => {
    if (more.status === 'success') setExtra((list) => [...list, ...more.data.filter((c) => !list.some((x) => x.id === c.id))])
  }, [more.status, more.data])

  const list = [...(first.data || []), ...extra]
  const exhausted = more.status === 'success' && more.data.length < BATCH

  return (
    <section aria-labelledby="famous-title" className="py-12 md:py-16">
      <SectionHeading
        id="famous-title"
        title="Characters the world knows by heart"
        intro="Fictional people from books, ordered by how many Wikipedia languages write about them."
      />
      {first.status === 'error' ? (
        <ErrorState message={first.error} onRetry={first.retry} className="!py-6" />
      ) : first.status !== 'success' ? (
        <CardGridSkeleton count={9} />
      ) : (
        <>
          <CardGrid characters={list} />
          {more.status === 'loading' && <CardGridSkeleton count={3} />}
          {more.status === 'error' && <ErrorState message={more.error} onRetry={more.retry} className="!py-6" />}
          {!exhausted && more.status !== 'loading' && more.status !== 'error' && (
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={() => setBatches((n) => n + 1)}
                className="rounded-full border border-line-strong px-6 py-3 font-medium text-heading transition hover:bg-primary-wash focus-visible:outline-2 focus-visible:outline-focus"
              >
                Show more characters
              </button>
            </div>
          )}
          <SourceNote source={WIKIDATA_SOURCE.name} url={WIKIDATA_SOURCE.url} note="community-maintained; only characters linked to a book on Open Library" className="mt-8" />
        </>
      )}
    </section>
  )
}

function SearchResults({ q }) {
  const verified = useAsync((signal) => searchCharacters(q, { signal }), [q])
  const tagged = useAsync((signal) => searchCharacterTags(q, { signal }), [q])
  const verifiedNames = new Set((verified.data || []).map((c) => c.name.toLowerCase()))
  const tags = (tagged.data || []).filter((t) => !verifiedNames.has(t.name.toLowerCase()))
  const done = verified.status !== 'loading' && tagged.status !== 'loading'
  const nothing = done && !verified.data?.length && !tags.length

  return (
    <div className="py-10 md:py-12">
      <h2 className="text-3xl" aria-live="polite">
        {done ? `Characters matching “${q}”` : `Searching for “${q}”…`}
      </h2>

      {nothing ? (
        verified.status === 'error' && tagged.status === 'error' ? (
          <ErrorState message={tagged.error} onRetry={() => (verified.retry(), tagged.retry())} />
        ) : (
          <EmptyState title="No one by that name yet" message="Try their full name, or the surname on its own." flower={Tulip} />
        )
      ) : (
        <>
          <section aria-labelledby="verified-title" className="mt-8">
            <h3 id="verified-title" className="font-sans text-sm font-semibold text-ink-soft">
              Fictional characters on Wikidata
            </h3>
            <div className="mt-4">
              {verified.status === 'loading' ? (
                <CardGridSkeleton count={3} />
              ) : verified.data?.length ? (
                <CardGrid characters={verified.data} />
              ) : (
                <p className="text-sm text-ink-faint">
                  {verified.status === 'error' ? 'Wikidata didn’t answer just now.' : 'No exact match on Wikidata. Full names work best there.'}
                </p>
              )}
            </div>
          </section>

          <section aria-labelledby="tagged-title" className="mt-12">
            <h3 id="tagged-title" className="font-sans text-sm font-semibold text-ink-soft">
              Names tagged in Open Library books
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-ink-faint">
              Readers tag the people in a book. Most are characters, but a few may be real people a book is about.
            </p>
            <div className="mt-4">
              {tagged.status === 'loading' ? (
                <Skeleton className="h-20 w-full" />
              ) : tags.length ? (
                <ul className="flex flex-wrap gap-2">
                  {tags.map((t) => (
                    <li key={t.name}>
                      <Chip tone="tulip" to={characterPath(t.name)}>
                        {t.name}
                        <span className="font-normal text-charcoal/70">
                          {formatNumber(t.books)} {t.books === 1 ? 'book' : 'books'}
                        </span>
                      </Chip>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-ink-faint">No other tagged names match.</p>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  )
}

/** /characters: search fictional characters, or browse the best-known ones. */
export default function CharactersPage() {
  useDocumentTitle('Characters')
  const [params, setParams] = useSearchParams()
  const q = (params.get('q') || '').trim()
  const [draft, setDraft] = useState(q)
  useEffect(() => setDraft(q), [q])

  // older links: /characters?name=Elizabeth%20Bennet
  const legacy = params.get('name')
  if (legacy) return <Navigate to={characterPath(legacy)} replace />

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Characters' }]}
        eyebrow="Fictional people"
        title="Characters"
        intro="Find a character, then follow them through every book they appear in."
        message={PAGE_MESSAGES.characters}
        flower="tulip"
      />

      <div className="container-garden pt-10 md:pt-14">
        <form
          role="search"
          className="flex max-w-2xl flex-col gap-3 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault()
            setParams(draft.trim() ? { q: draft.trim() } : {})
          }}
        >
          <label className="relative flex-1">
            <span className="sr-only">Search characters by name</span>
            <SearchIcon size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-faint" />
            <input
              type="search"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="A character’s name, e.g. Elizabeth Bennet"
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

        {q ? (
          <button
            type="button"
            onClick={() => setParams({})}
            className="mt-4 text-sm font-medium text-heading underline decoration-line-strong underline-offset-4 hover:decoration-primary"
          >
            Clear search and browse characters
          </button>
        ) : (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm text-ink-faint">Start with</span>
            {SPOTLIGHT_CHARACTERS.map((c) => (
              <Chip key={c.name} tone={FLOWER_TONE[c.flower]} size="sm" to={characterPath(c.name)}>
                {c.name}
              </Chip>
            ))}
          </div>
        )}
      </div>

      <div className="container-garden pb-10">{q ? <SearchResults key={q} q={q} /> : <FamousCharacters />}</div>
    </>
  )
}

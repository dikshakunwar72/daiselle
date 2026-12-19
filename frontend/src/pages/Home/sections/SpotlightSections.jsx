import { useState } from 'react'
import { Link } from 'react-router'
import BookCover from '@/components/books/BookCover'
import BookCard from '@/components/books/BookCard'
import SourceNote from '@/components/common/SourceNote'
import Chip from '@/components/common/Chip'
import { Skeleton } from '@/components/common/States'
import { ChevronLeftIcon, ChevronRightIcon, ExternalIcon, MaskIcon } from '@/components/common/Icons'
import { FLOWERS, Sunflower } from '@/components/botanical/Flowers'
import { useAsync } from '@/hooks/useAsync'
import { authorPhotoUrl, coverUrl, getAuthor, getAuthorWorks, getCharacterWorks } from '@/services/openLibrary'
import { SPOTLIGHT_AUTHORS, SPOTLIGHT_CHARACTERS, todaysIndex } from '../homeData'
import { HomeSection, Feed } from './shared'
import { formatNumber } from '@/utils/format'

/** Open Library bios can contain markdown links and source notes; keep plain prose. */
function cleanBio(bio) {
  if (!bio) return null
  // Keep only the opening paragraph: later ones are often quotes or notes.
  const first = bio.trim().split(/\r?\n\s*\r?\n/)[0]
  return first
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\(\[?Source\]?[^)]*\)/gi, '')
    .split(/\r?\n/)
    .filter((l) => l.trim() && !l.trim().startsWith('>') && !/^-{3,}/.test(l))
    .join(' ')
    .trim()
}

function excerpt(text, max = 420) {
  if (!text || text.length <= max) return text
  const cut = text.slice(0, max)
  const end = cut.lastIndexOf('. ')
  return `${end > 200 ? cut.slice(0, end + 1) : `${cut.trimEnd()}…`}`
}

function Stepper({ label, onPrev, onNext, index, total }) {
  const btn =
    'grid size-11 place-items-center rounded-full border border-line-strong bg-surface text-heading transition hover:bg-primary-wash'
  return (
    <div className="flex items-center gap-2">
      <button type="button" className={btn} onClick={onPrev} aria-label={`Previous ${label}`}>
        <ChevronLeftIcon size={18} />
      </button>
      <span className="min-w-12 text-center text-sm text-ink-faint tabular-nums" aria-live="polite">
        {index + 1} / {total}
      </span>
      <button type="button" className={btn} onClick={onNext} aria-label={`Next ${label}`}>
        <ChevronRightIcon size={18} />
      </button>
    </div>
  )
}

function AuthorPhoto({ id, name }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <div className="grid aspect-[4/5] w-full place-items-center rounded-card bg-primary-wash">
        <span className="font-display text-7xl text-heading" aria-hidden="true">{name?.[0]}</span>
        <span className="sr-only">No photograph available</span>
      </div>
    )
  }
  return (
    <img
      src={authorPhotoUrl(id, 'L')}
      alt={`Portrait of ${name}`}
      loading="lazy"
      onError={() => setFailed(true)}
      className="aspect-[4/5] w-full rounded-card object-cover shadow-lift"
    />
  )
}

/* ---------------------------------------------------------- 6. Author spotlight */

export function AuthorSpotlightSection() {
  return (
    <HomeSection
      id="author-spotlight"
      eyebrow="Author spotlight"
      title="The mind behind the worlds"
      intro="Behind every unforgettable world, there is a mind that imagined it."
      viewAllTo="/authors"
      viewAllLabel="All authors"
    >
      {(inView) => <AuthorSpotlight enabled={inView} />}
    </HomeSection>
  )
}

function AuthorSpotlight({ enabled }) {
  const [index, setIndex] = useState(() => todaysIndex(SPOTLIGHT_AUTHORS.length))
  const id = SPOTLIGHT_AUTHORS[index]
  const result = useAsync(
    async (signal) => {
      const [author, works] = await Promise.all([getAuthor(id, { signal }), getAuthorWorks(id, 4, { signal })])
      return { author, works: works.books }
    },
    [id],
    { enabled },
  )
  const n = SPOTLIGHT_AUTHORS.length
  const stepper = (
    <Stepper label="author" index={index} total={n} onPrev={() => setIndex((index - 1 + n) % n)} onNext={() => setIndex((index + 1) % n)} />
  )

  return (
    <Feed
      result={result}
      skeleton={
        <div className="grid gap-10 md:grid-cols-[18rem_1fr]">
          <Skeleton className="aspect-[4/5] rounded-card" />
          <div className="space-y-4">
            <Skeleton className="h-12 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-28" />
          </div>
        </div>
      }
    >
      {({ author, works }) => {
        const bio = excerpt(cleanBio(author.bio))
        const life = [author.birthDate, author.deathDate].filter(Boolean).join(' – ')
        return (
          <div className="grid gap-10 md:grid-cols-[minmax(0,18rem)_1fr] lg:gap-14">
            <div className="relative">
              <Sunflower size={110} className="absolute -top-8 -left-8 z-10 animate-sway-slow" />
              <AuthorPhoto id={author.id} name={author.name} />
            </div>
            <div className="flex flex-col">
              <h3 className="text-5xl md:text-6xl">
                <Link to={`/authors/${author.id}`} className="hover:underline">{author.name}</Link>
              </h3>
              {life && <p className="mt-2 text-ink-faint">{life}</p>}
              {bio ? (
                <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft">{bio}</p>
              ) : (
                <p className="mt-5 text-ink-faint">Biography not available.</p>
              )}
              <a
                href={author.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1 self-start text-sm font-medium text-heading underline underline-offset-4"
              >
                Full biography on Open Library <ExternalIcon size={14} />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              {works.length > 0 && (
                <>
                  <p className="eyebrow mt-8 mb-4">Most read works</p>
                  <ul className="grid max-w-2xl grid-cols-4 gap-4">
                    {works.map((w) => (
                      <li key={w.id}><BookCard book={w} showRating={false} /></li>
                    ))}
                  </ul>
                </>
              )}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                <SourceNote source="Open Library" url={author.url} note="biography and photograph" className="mt-0" />
                {stepper}
              </div>
            </div>
          </div>
        )
      }}
    </Feed>
  )
}

/* ------------------------------------------------------- 7. Character spotlight */

export function CharacterSpotlightSection() {
  return (
    <HomeSection
      id="character-spotlight"
      eyebrow="Fictional character spotlight"
      title="Someone you may have met on a page"
      intro="Some fictional people leave very real footprints in our hearts."
      viewAllTo="/characters"
      viewAllLabel="All characters"
      tone="tulip"
    >
      {(inView) => <CharacterSpotlight enabled={inView} />}
    </HomeSection>
  )
}

function CharacterSpotlight({ enabled }) {
  const [index, setIndex] = useState(() => todaysIndex(SPOTLIGHT_CHARACTERS.length))
  const character = SPOTLIGHT_CHARACTERS[index]
  const Flower = (FLOWERS.find((f) => f.key === character.flower) || FLOWERS[0]).Component
  const result = useAsync((signal) => getCharacterWorks(character.name, 4, { signal }), [character.name], { enabled })
  const n = SPOTLIGHT_CHARACTERS.length

  return (
    <div className="relative mx-auto max-w-5xl rounded-card border border-line bg-surface p-6 shadow-lift md:p-10">
      {/* pressed-flower corner */}
      <Flower size={90} className="absolute -top-8 -right-6 rotate-12" />
      <div className="grid gap-8 md:grid-cols-[1fr_1.3fr] md:items-center">
        <div>
          <Chip tone="lavender" size="sm">
            <MaskIcon size={14} /> Fictional character
          </Chip>
          <h3 className="mt-4 text-5xl md:text-6xl">{character.name}</h3>
          <Feed result={result} isEmpty={(d) => !d?.total} skeleton={<Skeleton className="mt-4 h-5 w-3/4" />} emptyTitle="No catalogued appearances" emptyMessage="Open Library has no works tagged with this character yet.">
            {({ total, books }) => (
              <p className="mt-4 text-lg text-ink-soft">
                Appears in <strong className="font-semibold text-ink">{formatNumber(total)}</strong> work{total === 1 ? '' : 's'} catalogued by
                Open Library, beginning with <em className="font-literary text-xl text-ink">{books[0]?.title}</em>.
              </p>
            )}
          </Feed>
          <p className="mt-4 text-sm text-ink-faint">
            A full character profile (personality, relationships and screen portrayals) arrives with the Characters
            encyclopedia, built only from verified sources.
          </p>
          <div className="mt-6">
            <Stepper label="character" index={index} total={n} onPrev={() => setIndex((index - 1 + n) % n)} onNext={() => setIndex((index + 1) % n)} />
          </div>
        </div>
        <Feed result={result} skeleton={<div className="grid grid-cols-4 gap-3">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="aspect-[2/3]" />)}</div>} isEmpty={(d) => !d?.books?.length}>
          {({ books }) => (
            <div>
              <ul className="grid grid-cols-4 gap-3">
                {books.map((b, i) => (
                  <li key={b.id} className={i % 2 ? 'translate-y-4' : ''}>
                    <Link to={`/books/${b.id}`} className="block transition duration-500 ease-petal hover:-translate-y-1">
                      <BookCover src={coverUrl({ coverId: b.coverId })} title={b.title} author={b.authors[0]} />
                    </Link>
                  </li>
                ))}
              </ul>
              <SourceNote
                source="Open Library"
                url={`https://openlibrary.org/search?q=${encodeURIComponent(`person:"${character.name}"`)}`}
                note="character tags"
                className="mt-8"
              />
            </div>
          )}
        </Feed>
      </div>
    </div>
  )
}

import { Link } from 'react-router'
import BookCover from '@/components/books/BookCover'
import SourceNote from '@/components/common/SourceNote'
import Chip from '@/components/common/Chip'
import { Skeleton } from '@/components/common/States'
import { ExternalIcon, FilmIcon } from '@/components/common/Icons'
import { Lily, Tulip } from '@/components/botanical/Flowers'
import { useAsync } from '@/hooks/useAsync'
import { useInView } from '@/hooks/useInView'
import { coverUrl, getWorksByKeys } from '@/services/openLibrary'
import { getFilmAdaptations, getUpcomingAdaptations } from '@/services/wikidata'
import { HomeSection, Feed } from './shared'
import { formatDate } from '@/utils/format'

/**
 * Wikidata gives us the source book's Open Library id. Work ids (…W) need a
 * lookup for the cover; edition ids (…M) have a direct cover URL.
 */
async function withCovers(items, signal) {
  const workIds = [...new Set(items.map((i) => i.book.olid).filter((id) => id?.endsWith('W')))]
  const works = await getWorksByKeys(workIds, { signal }).catch(() => [])
  const coverByWork = new Map(works.map((w) => [w.id, w.coverId]))
  return items.map((i) => ({
    ...i,
    book: {
      ...i.book,
      cover: i.book.olid?.endsWith('W')
        ? coverUrl({ coverId: coverByWork.get(i.book.olid) })
        : coverUrl({ olid: i.book.olid }),
    },
  }))
}

/* ----------------------------------------------------- 8. Books that became movies */

export function BooksToFilmsSection() {
  const [ref, inView] = useInView()
  return (
    <section ref={ref} aria-labelledby="films-title" className="relative overflow-hidden bg-[#1f2a23] py-16 text-[#f3eee2] md:py-24 dark:bg-[#141b16]">
      {/* film-strip perforations */}
      <div className="absolute inset-x-0 top-3 flex justify-around opacity-20" aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => <span key={i} className="h-3 w-5 rounded-sm bg-[#f3eee2]" />)}
      </div>
      <div className="absolute inset-x-0 bottom-3 flex justify-around opacity-20" aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => <span key={i} className="h-3 w-5 rounded-sm bg-[#f3eee2]" />)}
      </div>
      <Tulip size={200} className="pointer-events-none absolute -bottom-10 -left-10 opacity-20" />
      <FilmsBody enabled={inView} />
    </section>
  )
}

function FilmsBody({ enabled }) {
  // This section is dark in both themes, so it uses its own fixed colours.
  const result = useAsync(async (signal) => withCovers(await getFilmAdaptations({ limit: 10, signal }), signal), [], { enabled })
  return (
    <div className="container-garden relative">
      <header className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow !text-[#cfc9ba]">Books that became movies</p>
          <h2 id="films-title" className="mt-2 text-3xl !text-[#f3eee2] md:text-[2.6rem]">From the page to the silver screen</h2>
          <p className="mt-2 font-literary text-lg text-[#cfc9ba]">First we imagine the world. Then we watch it come alive.</p>
        </div>
        <Link to="/adaptations" className="inline-flex items-center gap-1.5 self-start text-sm font-semibold underline decoration-2 underline-offset-4 md:self-auto">
          All adaptations →
        </Link>
      </header>
      <Feed
        result={result}
        skeleton={<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-72 !bg-white/10" />)}</div>}
        emptyTitle="No adaptations found"
      >
        {(films) => (
          <>
            <ul className="-mx-[clamp(1rem,4vw,2.5rem)] flex snap-x gap-5 overflow-x-auto px-[clamp(1rem,4vw,2.5rem)] pb-4 [scrollbar-width:none]">
              {films.map((f) => (
                <li key={f.id} className="w-60 shrink-0 snap-start">
                  <article className="group h-full rounded-card bg-white/[0.06] p-4 ring-1 ring-white/10 transition duration-500 ease-petal hover:-translate-y-1 hover:bg-white/[0.1]">
                    <div className="relative">
                      <BookCover src={f.book.cover} title={f.book.title} className="!shadow-none" />
                      <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-xs font-medium">
                        <FilmIcon size={13} /> Film{f.year ? ` · ${f.year}` : ''}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-2xl leading-tight font-semibold !text-[#f3eee2]">{f.title}</h3>
                    {f.directors && <p className="mt-1 text-sm text-[#cfc9ba]">Directed by {f.directors}</p>}
                    <p className="mt-3 border-t border-white/10 pt-3 text-sm text-[#cfc9ba]">
                      Based on <em className="font-literary text-base text-[#f3eee2]">{f.book.title}</em>
                    </p>
                    <a
                      href={f.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs text-[#a8a394] underline underline-offset-2 hover:text-[#f3eee2]"
                    >
                      Wikidata record <ExternalIcon size={12} />
                      <span className="sr-only">{`for ${f.title} (opens in a new tab)`}</span>
                    </a>
                  </article>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-[#a8a394]">
              Source: <a href="https://www.wikidata.org" className="underline" target="_blank" rel="noopener noreferrer">Wikidata</a> for
              film details · book covers from Open Library · film posters arrive with TMDB in a later step.
            </p>
          </>
        )}
      </Feed>
    </div>
  )
}

/* -------------------------------------------------- 9. Upcoming book adaptations */

export function UpcomingAdaptationsSection() {
  return (
    <HomeSection
      id="upcoming"
      eyebrow="Upcoming book adaptations"
      title="Stories preparing for a new life"
      intro="Some stories are preparing for a new kind of life."
      viewAllTo="/adaptations/upcoming"
    >
      {(inView) => <UpcomingFeed enabled={inView} />}
    </HomeSection>
  )
}

function UpcomingFeed({ enabled }) {
  const result = useAsync(async (signal) => withCovers(await getUpcomingAdaptations({ limit: 6, signal }), signal), [], { enabled })
  return (
    <Feed
      result={result}
      skeleton={<div className="grid gap-4 md:grid-cols-3">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-44" />)}</div>}
      emptyTitle="Nothing announced right now"
      emptyMessage="No upcoming screen adaptations with a reported release date were found on Wikidata."
    >
      {(items) => (
        <>
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((u) => (
              <li key={u.id}>
                <article className="relative flex h-full gap-4 overflow-hidden rounded-card border border-line bg-surface p-4 shadow-soft">
                  <Lily size={70} className="pointer-events-none absolute -right-4 -bottom-4 opacity-30" />
                  <div className="w-24 shrink-0">
                    <BookCover src={u.book.cover} title={u.book.title} />
                  </div>
                  <div className="relative min-w-0">
                    <Chip tone="butter" size="sm">Scheduled · per Wikidata</Chip>
                    <h3 className="mt-2 font-display text-2xl leading-tight font-semibold text-heading">{u.title}</h3>
                    <p className="text-sm text-ink-soft capitalize">{u.type}</p>
                    <p className="mt-2 text-sm text-ink-soft">
                      Reported release: <strong className="font-semibold text-ink">{u.releaseLabel}</strong>
                    </p>
                    <p className="mt-1 text-sm text-ink-faint">
                      Based on <em className="font-literary text-base text-ink-soft">{u.book.title}</em>
                    </p>
                    <a href={u.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-heading underline underline-offset-2">
                      Verify on Wikidata <ExternalIcon size={12} />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </div>
                </article>
              </li>
            ))}
          </ul>
          <SourceNote
            source="Wikidata"
            url="https://www.wikidata.org"
            note={`community-reported release dates, not official confirmations · checked ${formatDate(new Date())}`}
          />
        </>
      )}
    </Feed>
  )
}

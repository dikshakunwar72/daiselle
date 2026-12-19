import { Link } from 'react-router'
import BookCard, { RatingLine, SaveButton } from '@/components/books/BookCard'
import BookCover from '@/components/books/BookCover'
import BookCarousel from '@/components/books/BookCarousel'
import SourceNote from '@/components/common/SourceNote'
import { Skeleton } from '@/components/common/States'
import { Lily, Sunflower } from '@/components/botanical/Flowers'
import { useAsync } from '@/hooks/useAsync'
import { coverUrl, getTrending, searchBooks } from '@/services/openLibrary'
import { HomeSection, Feed } from './shared'
import { isFeatureable } from '../homeData'

const OL = 'https://openlibrary.org'
const yearNow = new Date().getFullYear()

function CarouselSkeleton() {
  return (
    <div className="flex gap-5 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 7 }, (_, i) => (
        <div key={i} className="w-36 shrink-0 sm:w-40 lg:w-44">
          <Skeleton className="aspect-[2/3] rounded-2xl" />
          <Skeleton className="mt-3 h-4 w-4/5" />
          <Skeleton className="mt-2 h-3 w-1/2" />
        </div>
      ))}
    </div>
  )
}

/* ------------------------------------------------------- 1. Trending books */

export function TrendingSection() {
  return (
    <HomeSection
      id="trending"
      eyebrow="Trending this week"
      title="Books the world is reading"
      intro="What curious minds everywhere are opening right now."
      viewAllTo="/discover?sort=trending"
    >
      {(inView) => <TrendingFeed enabled={inView} />}
    </HomeSection>
  )
}

function TrendingFeed({ enabled }) {
  const result = useAsync((signal) => getTrending('weekly', 9, { signal }), [], { enabled })
  return (
    <Feed
      result={result}
      skeleton={
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_1.4fr]">
          <Skeleton className="h-[26rem] rounded-card" />
          <div className="grid gap-4 sm:grid-cols-2">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-24" />)}</div>
        </div>
      }
    >
      {(books) => {
        const [first, ...rest] = books
        return (
          <>
            <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_1.4fr]">
              {/* #1 featured */}
              <article className="group relative flex flex-col gap-6 overflow-hidden rounded-card border border-line bg-surface p-6 shadow-soft sm:flex-row lg:flex-col xl:flex-row">
                <Sunflower size={160} className="pointer-events-none absolute -right-10 -bottom-12 opacity-25" />
                <div className="relative w-40 shrink-0 sm:w-44">
                  <BookCover src={coverUrl({ coverId: first.coverId }, 'L')} title={first.title} author={first.authors[0]} loading="eager" />
                  <SaveButton book={first} className="absolute top-2 right-2 z-10" />
                </div>
                <div className="relative flex flex-col">
                  <span className="font-display text-7xl leading-none font-semibold text-sunflower">01</span>
                  <p className="eyebrow mt-3">Most read this week</p>
                  <h3 className="mt-2 text-3xl leading-tight">
                    <Link to={`/books/${first.id}`} className="after:absolute after:inset-0 hover:underline">
                      {first.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-ink-soft">
                    {first.authors[0] || 'Author not listed'}
                    {first.year && <span className="text-ink-faint"> · first published {first.year}</span>}
                  </p>
                  <RatingLine rating={first.rating} className="mt-3" />
                </div>
              </article>
              {/* #2–9 ranked list */}
              <ol className="grid content-start gap-x-6 gap-y-1 sm:grid-cols-2">
                {rest.map((b, i) => (
                  <li key={b.id} className="group relative flex items-center gap-4 rounded-2xl p-2 transition hover:bg-surface">
                    <span className="w-8 shrink-0 text-right font-display text-3xl font-semibold text-line-strong transition group-hover:text-sunflower">
                      {String(i + 2).padStart(2, '0')}
                    </span>
                    <div className="w-14 shrink-0">
                      <BookCover src={coverUrl({ coverId: b.coverId }, 'S')} title={b.title} author={b.authors[0]} className="rounded-lg" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="line-clamp-2 font-display text-lg leading-tight font-semibold text-heading">
                        <Link to={`/books/${b.id}`} className="after:absolute after:inset-0 hover:underline">
                          {b.title}
                        </Link>
                      </h3>
                      <p className="line-clamp-1 text-sm text-ink-faint">{b.authors[0] || 'Author not listed'}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <SourceNote source="Open Library" url={`${OL}/trending/weekly`} note="weekly trending, based on reader activity" />
          </>
        )
      }}
    </Feed>
  )
}

/* ------------------------------------------------- generic carousel section */

function CarouselFeed({ enabled, label, params, source, sourceUrl, note, filter = () => true }) {
  const result = useAsync((signal) => searchBooks(params, { signal }).then((r) => r.books.filter((b) => isFeatureable(b) && filter(b))), [JSON.stringify(params)], { enabled })
  return (
    <Feed result={result} skeleton={<CarouselSkeleton />}>
      {(books) => (
        <>
          <BookCarousel label={label}>
            {books.map((b) => (
              <BookCard key={b.id} book={b} />
            ))}
          </BookCarousel>
          <SourceNote source={source} url={sourceUrl} note={note} className="mt-0" />
        </>
      )}
    </Feed>
  )
}

/* ------------------------------------------------------- 2. New releases */

export function NewReleasesSection() {
  return (
    <HomeSection
      id="new-releases"
      eyebrow="Recently added"
      title="Fresh from the press"
      intro="New releases from the last two years, ordered by how many readers have shelved them."
      viewAllTo="/discover?sort=recent"
      tone="wash"
    >
      {(inView) => (
        <CarouselFeed
          enabled={inView}
          label="New releases"
          params={{ q: `first_publish_year:[${yearNow - 1} TO ${yearNow}]`, sort: 'readinglog', limit: 14 }}
          source="Open Library"
          sourceUrl={OL}
          note={`first published ${yearNow - 1}–${yearNow}`}
          filter={(b) => b.coverId}
        />
      )}
    </HomeSection>
  )
}

/* ------------------------------------------- 10. Motivation & personal growth */

export function MotivationSection() {
  return (
    <HomeSection
      id="growth"
      eyebrow="Motivation & personal growth"
      title="Turn the page on a new chapter"
      intro="Turn the page. Your next chapter is still unwritten."
      viewAllTo="/motivation"
      tone="butter"
      className="overflow-hidden"
    >
      {(inView) => (
        <>
          <Sunflower size={220} className="pointer-events-none absolute -top-16 -right-16 hidden opacity-30 md:block" />
          <CarouselFeed
            enabled={inView}
            label="Personal growth books"
            params={{ q: 'subject_key:self-help', sort: 'readinglog', limit: 14 }}
            source="Open Library"
            sourceUrl={`${OL}/subjects/self-help`}
            note="most shelved self-help titles"
            filter={(b) => b.coverId}
          />
          <p className="mt-3 max-w-2xl text-sm text-ink-faint">
            Books can inspire and guide, but they are not a substitute for professional medical, mental-health or
            financial advice.
          </p>
        </>
      )}
    </HomeSection>
  )
}

/* --------------------------------------------------- 11. Biography collection */

export function BiographySection() {
  return (
    <HomeSection
      id="biographies"
      eyebrow="Biographies & memoirs"
      title="Real lives, extraordinary stories"
      intro="Real lives can tell the most extraordinary stories."
      viewAllTo="/biographies"
    >
      {(inView) => <BiographyFeed enabled={inView} />}
    </HomeSection>
  )
}

function BiographyFeed({ enabled }) {
  const result = useAsync(
    (signal) =>
      searchBooks({ q: 'subject_key:biography AND -subject_key:fiction', sort: 'readinglog', limit: 12 }, { signal }).then((r) =>
        r.books.filter((b) => b.coverId && isFeatureable(b)),
      ),
    [],
    { enabled },
  )
  return (
    <Feed result={result} skeleton={<CarouselSkeleton />}>
      {(books) => {
        const [lead, ...rest] = books
        return (
          <>
            <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
              <article className="group relative overflow-hidden rounded-card bg-primary-wash p-6 md:p-8">
                <Lily size={150} className="pointer-events-none absolute -right-8 -bottom-8 opacity-50" />
                <div className="relative flex gap-5">
                  <div className="w-28 shrink-0 md:w-36">
                    <BookCover src={coverUrl({ coverId: lead.coverId })} title={lead.title} author={lead.authors[0]} />
                  </div>
                  <div className="min-w-0">
                    <p className="eyebrow">Most read life story</p>
                    <h3 className="mt-2 text-2xl leading-tight md:text-3xl">
                      <Link to={`/books/${lead.id}`} className="after:absolute after:inset-0 hover:underline">{lead.title}</Link>
                    </h3>
                    <p className="mt-1 text-ink-soft">{lead.authors[0]}</p>
                    {lead.year && <p className="text-sm text-ink-faint">First published {lead.year}</p>}
                    <RatingLine rating={lead.rating} className="mt-3" />
                  </div>
                </div>
              </article>
              <ul className="grid grid-cols-2 gap-5 sm:grid-cols-4">
                {rest.slice(0, 8).map((b) => (
                  <li key={b.id}><BookCard book={b} showRating={false} /></li>
                ))}
              </ul>
            </div>
            <SourceNote source="Open Library" url={`${OL}/subjects/biography`} note="biography subject, excluding fiction" />
          </>
        )
      }}
    </Feed>
  )
}

/* ----------------------------------------------------- 12. Hidden literary gems */

export function HiddenGemsSection() {
  return (
    <HomeSection
      id="hidden-gems"
      eyebrow="Hidden literary gems"
      title="Loved deeply, known quietly"
      intro="Highly rated by the readers who found them, and waiting for a few more."
      viewAllTo="/discover?collection=hidden-gems"
      tone="lavender"
    >
      {(inView) => (
        <CarouselFeed
          enabled={inView}
          label="Hidden gems"
          params={{ q: 'ratings_count:[30 TO 150]', sort: 'rating', limit: 14 }}
          source="Open Library"
          sourceUrl={OL}
          note="highest rated among books with 30–150 ratings"
          filter={(b) => b.coverId}
        />
      )}
    </HomeSection>
  )
}

/* -------------------------------------------------------- 13. Reader favorites */

export function ReaderFavoritesSection() {
  return (
    <HomeSection
      id="reader-favorites"
      eyebrow="Reader favorites"
      title="The books readers rate highest"
      intro="Some books are read once. Others become a part of us."
      viewAllTo="/discover?sort=rated"
    >
      {(inView) => <FavoritesFeed enabled={inView} />}
    </HomeSection>
  )
}

function FavoritesFeed({ enabled }) {
  const result = useAsync((signal) => searchBooks({ q: 'ratings_count:[500 TO *]', sort: 'rating', limit: 10 }, { signal }).then((r) => r.books), [], { enabled })
  return (
    <Feed result={result}>
      {(books) => (
        <>
          <ol className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            {books.map((b, i) => (
              <li key={b.id} className="relative">
                <span
                  className="absolute -top-4 -left-2 z-10 grid size-10 place-items-center rounded-full border-2 border-bg bg-heading font-display text-lg font-semibold text-bg shadow-soft"
                >
                  <span className="sr-only">Rank </span>{i + 1}
                </span>
                <BookCard book={b} />
              </li>
            ))}
          </ol>
          <SourceNote source="Open Library" url={OL} note="ranked by Open Library's rating score, books with 500+ ratings" />
        </>
      )}
    </Feed>
  )
}

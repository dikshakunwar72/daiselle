import { Link } from 'react-router'
import BookCover from '@/components/books/BookCover'
import SourceNote from '@/components/common/SourceNote'
import { Skeleton } from '@/components/common/States'
import { ArrowRightIcon } from '@/components/common/Icons'
import { useAsync } from '@/hooks/useAsync'
import { coverUrl, searchBooks } from '@/services/openLibrary'
import { COLLECTIONS } from '../homeData'
import { HomeSection } from './shared'
import { formatNumber } from '@/utils/format'

/* 14. Curated reading collections: fanned covers from a real subject. */
export default function CollectionsSection() {
  return (
    <HomeSection
      id="collections"
      eyebrow="Curated reading collections"
      title="Little libraries for every mood"
      intro="Every reader has a universe of their own."
      viewAllTo="/collections"
      tone="wash"
    >
      {(inView) => (
        <>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {COLLECTIONS.map((c) => (
              <li key={c.key}><CollectionCard collection={c} enabled={inView} /></li>
            ))}
          </ul>
          <SourceNote source="Open Library" url="https://openlibrary.org/subjects" note="collections curated by DAISELLE from Open Library subjects" />
        </>
      )}
    </HomeSection>
  )
}

function CollectionCard({ collection, enabled }) {
  const result = useAsync(
    (signal) =>
      searchBooks({ q: `subject_key:${collection.subject}`, sort: 'readinglog', limit: 6 }, { signal }).then((r) => ({
        total: r.total,
        books: r.books.filter((b) => b.coverId).slice(0, 3),
      })),
    [collection.subject],
    { enabled },
  )
  const books = result.data?.books || []

  return (
    <Link
      to={`/collections/${collection.key}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line p-6 transition duration-500 ease-petal hover:-translate-y-1 hover:shadow-lift"
      style={{ background: `color-mix(in oklab, var(--${collection.tone}) 30%, var(--surface))` }}
    >
      {/* fanned covers */}
      <div className="relative mx-auto mb-6 h-44 w-56" aria-hidden="true">
        {result.status === 'success'
          ? books.map((b, i) => (
              <div
                key={b.id}
                className="absolute bottom-0 left-1/2 w-24 transition duration-500 ease-petal"
                style={{
                  transform: `translateX(-50%) translateX(${(i - 1) * 58}px) rotate(${(i - 1) * 9}deg)`,
                  zIndex: i === 1 ? 2 : 1,
                }}
              >
                <BookCover src={coverUrl({ coverId: b.coverId })} title={b.title} className="group-hover:shadow-lift" />
              </div>
            ))
          : [0, 1, 2].map((i) => (
              <Skeleton
                key={i}
                className="absolute bottom-0 left-1/2 aspect-[2/3] w-24"
                style={{ transform: `translateX(-50%) translateX(${(i - 1) * 58}px) rotate(${(i - 1) * 9}deg)` }}
              />
            ))}
      </div>
      <h3 className="text-2xl leading-tight">{collection.title}</h3>
      <p className="mt-1 flex-1 text-ink-soft">{collection.blurb}</p>
      <p className="mt-4 flex items-center justify-between text-sm font-semibold text-heading">
        <span>{result.status === 'success' ? `${formatNumber(result.data.total)} books on Open Library` : ' '}</span>
        <ArrowRightIcon size={16} className="transition group-hover:translate-x-1" />
      </p>
    </Link>
  )
}

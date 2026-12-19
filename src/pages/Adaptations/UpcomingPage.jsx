import { Link } from 'react-router'
import BookCover from '@/components/books/BookCover'
import PageHeader from '@/components/common/PageHeader'
import SourceNote from '@/components/common/SourceNote'
import { FilmIcon } from '@/components/common/Icons'
import { EmptyState, ErrorState, Skeleton } from '@/components/common/States'
import { Lily } from '@/components/botanical/Flowers'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { WIKIDATA_SOURCE, getUpcomingAdaptations } from '@/services/wikidata'
import { coversFor } from './adaptationData'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import { formatDate } from '@/utils/format'

const capitalise = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)

/** /adaptations/upcoming: release dates Wikidata lists in the future, grouped by year. */
export default function UpcomingPage() {
  useDocumentTitle('Upcoming Adaptations')
  const result = useAsync(async (signal) => {
    const items = await getUpcomingAdaptations({ limit: 80, signal })
    const covers = await coversFor(items.map((i) => i.book.olid), { signal })
    return items.map((i) => ({ ...i, cover: covers.get(i.book.olid) }))
  }, [])

  const byYear = new Map()
  for (const item of result.data || []) {
    const y = new Date(item.releaseDate).getUTCFullYear()
    byYear.set(y, [...(byYear.get(y) || []), item])
  }

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Adaptations', to: '/adaptations' }, { label: 'Upcoming' }]}
        eyebrow="Coming to screens"
        title="Upcoming Adaptations"
        intro="Films and series based on books, with a release date that hasn’t arrived yet."
        message={PAGE_MESSAGES.upcoming}
        flower="lily"
      />

      <div className="container-garden py-12 md:py-16">
        <p className="mb-10 max-w-2xl rounded-2xl border border-dashed border-line-strong p-4 text-sm text-ink-soft">
          These are reported dates, not promises. Productions move, and Wikidata shows only as much of a date as is known: a year,
          a month or a day.
        </p>

        {result.status === 'error' ? (
          <ErrorState message={result.error} onRetry={result.retry} />
        ) : result.status !== 'success' ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-40" />
            ))}
          </div>
        ) : !result.data.length ? (
          <EmptyState title="Nothing announced right now" message="When new adaptations are dated on Wikidata, they’ll bloom here." flower={Lily} />
        ) : (
          [...byYear.entries()].map(([year, items]) => (
            <section key={year} aria-labelledby={`y-${year}`} className="mb-14">
              <h2 id={`y-${year}`} className="flex items-baseline gap-3 border-b border-line pb-3 text-4xl tabular-nums">
                {year}
                <span className="font-sans text-sm font-normal text-ink-faint">
                  {items.length} {items.length === 1 ? 'title' : 'titles'}
                </span>
              </h2>
              <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <li key={item.id}>
                    <article className="group relative flex h-full gap-4 rounded-2xl border border-line bg-surface p-4 transition duration-300 ease-petal hover:-translate-y-0.5 hover:shadow-soft">
                      <div className="w-20 shrink-0">
                        <BookCover src={item.cover} title={item.book.title} compact />
                      </div>
                      <div className="min-w-0">
                        <p className="inline-flex items-center gap-1 rounded-full bg-peach/45 px-2.5 py-0.5 text-xs font-medium text-charcoal dark:bg-peach/80">
                          <FilmIcon size={12} /> {capitalise(item.type)}
                        </p>
                        <h3 className="mt-2 font-display text-xl leading-tight font-semibold text-heading">
                          <Link
                            to={`/adaptations/${item.id}`}
                            className="after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-focus"
                          >
                            {item.title}
                          </Link>
                        </h3>
                        <p className="mt-1 text-sm text-ink-soft">Reported for {item.releaseLabel}</p>
                        <p className="mt-2 text-sm text-ink-faint">
                          Based on <em className="font-literary text-base text-ink">{item.book.title}</em>
                        </p>
                      </div>
                    </article>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
        <SourceNote source={WIKIDATA_SOURCE.name} url={WIKIDATA_SOURCE.url} note={`release dates as listed, checked ${formatDate(new Date())}; covers from Open Library`} />
      </div>
    </>
  )
}

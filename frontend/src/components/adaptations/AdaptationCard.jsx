import { Link } from 'react-router'
import BookCover from '@/components/books/BookCover'
import { FilmIcon } from '@/components/common/Icons'
import { useAsync } from '@/hooks/useAsync'
import { getTmdbTitle, useTmdbEnabled } from '@/services/tmdb'
import { cx } from '@/utils/cx'

/**
 * One adaptation: its poster from TMDB when connected, otherwise the cover
 * of the book it adapts (clearly labelled as the book cover).
 */
export default function AdaptationCard({ adaptation: a, cover, className }) {
  const tmdbOn = useTmdbEnabled()
  const tmdb = useAsync((signal) => getTmdbTitle(a.tmdb, { signal }), [a.tmdb?.id, tmdbOn], { enabled: tmdbOn && Boolean(a.tmdb) })
  const poster = tmdb.data?.poster
  return (
    <article className={cx('group relative flex h-full flex-col', className)}>
      <div className="relative transition duration-500 ease-petal group-hover:-translate-y-1.5">
        {poster ? (
          <img src={poster} alt="" loading="lazy" className="aspect-[2/3] w-full rounded-2xl object-cover shadow-soft group-hover:shadow-lift" />
        ) : (
          <div className="relative">
            <BookCover src={cover} title={a.book.title} author={a.book.author} sizes="180px" />
            {cover && <span className="absolute top-2 right-2 rounded-full bg-surface/90 px-2 py-0.5 text-[0.65rem] font-medium text-ink-soft">Book cover</span>}
          </div>
        )}
        <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-charcoal/80 px-2 py-0.5 text-[0.7rem] font-medium text-cream">
          <FilmIcon size={12} /> {a.kind}
          {a.year ? `, ${a.year}` : ''}
        </span>
      </div>
      <h3 className="mt-3 font-display text-[1.12rem] leading-tight font-semibold text-heading">
        <Link
          to={`/adaptations/${a.id}`}
          className="line-clamp-2 after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-focus"
        >
          {a.title}
        </Link>
      </h3>
      {a.directors?.length > 0 && <p className="mt-0.5 line-clamp-1 text-sm text-ink-soft">Directed by {a.directors.slice(0, 2).join(' & ')}</p>}
      <p className="mt-1.5 line-clamp-2 text-sm text-ink-faint">
        Based on <em className="font-literary text-[0.98rem] text-ink">{a.book.title}</em>
        {a.book.author && <> by {a.book.author}</>}
      </p>
    </article>
  )
}

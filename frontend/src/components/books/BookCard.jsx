import { Link } from 'react-router'
import BookCover from './BookCover'
import { BookmarkIcon, FilmIcon } from '@/components/common/Icons'
import { coverUrl } from '@/services/openLibrary'
import { useShelfStore } from '@/store/shelfStore'
import { toast } from '@/store/toastStore'
import { formatCompact } from '@/utils/format'
import { cx } from '@/utils/cx'

/** Bookmark toggle, shared by cards and the book page. */
export function SaveButton({ book, className }) {
  const saved = useShelfStore((s) => Boolean(s.saved[book.id]))
  const toggleSaved = useShelfStore((s) => s.toggleSaved)
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault()
        const nowSaved = toggleSaved(book)
        toast[nowSaved ? 'success' : 'info'](
          nowSaved ? 'Saved to your shelf' : 'Removed from your shelf',
          book.title,
        )
      }}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${book.title} from your shelf` : `Save ${book.title} to your shelf`}
      className={cx(
        'grid size-10 place-items-center rounded-full border shadow-soft backdrop-blur transition duration-300 ease-petal hover:scale-105',
        saved ? 'border-transparent bg-primary text-primary-ink' : 'border-line bg-surface/90 text-heading',
        className,
      )}
    >
      <BookmarkIcon size={18} filled={saved} />
    </button>
  )
}

/** Compact rating line: only shown when a source actually has ratings. */
export function RatingLine({ rating, className }) {
  if (!rating) return null
  return (
    <p className={cx('flex items-center gap-1.5 text-xs text-ink-faint', className)}>
      <svg viewBox="0 0 24 24" className="size-3.5" aria-hidden="true">
        <path d="M12 3.2l2.6 5.5 6 .7-4.4 4.1 1.2 5.9L12 16.5l-5.4 2.9 1.2-5.9L3.4 9.4l6-.7Z" fill="var(--fl-sun-back)" />
      </svg>
      <span className="font-semibold text-ink-soft">{Number(rating.average).toFixed(1)}</span>
      <span>
        ({formatCompact(rating.count)}) · {rating.source}
      </span>
      <span className="sr-only">{`, average of ${rating.count} ratings on ${rating.source}`}</span>
    </p>
  )
}

/**
 * The standard book card. The whole card links to the book page; the
 * bookmark button sits above the link.
 *  - book: normalized book (see services/openLibrary.normalizeWork)
 *  - adaptation: optional label, e.g. "Film · 1991"
 */
export default function BookCard({ book, adaptation, showRating = true, size = 'md', className }) {
  const author = book.authors?.[0]
  return (
    <article className={cx('group relative flex flex-col', className)}>
      <div className="relative transition duration-500 ease-petal group-hover:-translate-y-1.5 group-hover:[&>div]:shadow-lift">
        <BookCover
          src={coverUrl({ coverId: book.coverId, olid: book.olid })}
          title={book.title}
          author={author}
          sizes={size === 'lg' ? '240px' : '180px'}
        />
        <SaveButton
          book={book}
          className="absolute top-2 right-2 z-10 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100 md:aria-pressed:opacity-100"
        />
        {adaptation && (
          <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-charcoal/80 px-2 py-0.5 text-[0.7rem] font-medium text-cream">
            <FilmIcon size={12} /> {adaptation}
          </span>
        )}
      </div>
      <h3 className={cx('mt-3 font-display leading-tight font-semibold text-heading', size === 'lg' ? 'text-xl' : 'text-[1.08rem]')}>
        <Link to={`/books/${book.id}`} className="line-clamp-2 after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-focus">
          {book.title}
        </Link>
      </h3>
      <p className="mt-0.5 line-clamp-1 text-sm text-ink-soft">
        {author || 'Author not listed'}
        {book.year && <span className="text-ink-faint"> · {book.year}</span>}
      </p>
      {showRating && <RatingLine rating={book.rating} className="mt-1.5" />}
    </article>
  )
}

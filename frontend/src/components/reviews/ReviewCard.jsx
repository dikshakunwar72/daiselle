import { useState } from 'react'
import { Link } from 'react-router'
import { StarRating } from '@/components/common/Rating'
import { formatDate } from '@/utils/format'
import { initialsOf } from '@/store/authStore'
import { cx } from '@/utils/cx'

/** One DAISELLE reader review. Spoilers stay hidden until the reader asks. */
export default function ReviewCard({ review, showBook = false, actions, className }) {
  const [reveal, setReveal] = useState(!review.spoiler)
  return (
    <article className={cx('rounded-2xl border border-line bg-surface p-5', className)}>
      <header className="flex flex-wrap items-center gap-3">
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-lavender/70 text-sm font-semibold text-charcoal">
          {initialsOf(review.userName)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-medium text-heading">{review.userName}</p>
          <p className="text-xs text-ink-faint">
            {formatDate(review.createdAt)}
            {review.updatedAt && ' · edited'}
          </p>
        </div>
        <StarRating value={review.rating} size={16} />
      </header>
      {showBook && (
        <p className="mt-3 text-sm text-ink-soft">
          on{' '}
          <Link to={`/books/${review.bookId}`} className="font-medium text-heading underline decoration-line-strong underline-offset-4 hover:decoration-primary">
            {review.bookTitle}
          </Link>
          {review.bookAuthor && ` by ${review.bookAuthor}`}
        </p>
      )}
      {review.text &&
        (reveal ? (
          <p className="mt-3 whitespace-pre-line leading-relaxed text-ink">{review.text}</p>
        ) : (
          <button
            type="button"
            onClick={() => setReveal(true)}
            className="mt-3 w-full rounded-xl border border-dashed border-line-strong px-4 py-3 text-left text-sm text-ink-soft transition hover:bg-primary-wash"
          >
            This review mentions spoilers. Show it
          </button>
        ))}
      {review.hidden && (
        <p className="mt-4 rounded-xl bg-tulip/25 px-3.5 py-2.5 text-sm text-heading">
          Other readers can’t see this review right now: it was reported and is waiting for a DAISELLE admin to look at it.
        </p>
      )}
      {actions && <div className="mt-4 flex flex-wrap gap-2">{actions}</div>}
    </article>
  )
}

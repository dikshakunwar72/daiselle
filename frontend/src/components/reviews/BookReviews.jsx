import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router'
import Button from '@/components/common/Button'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import { StarInput } from '@/components/common/Rating'
import { inputClass } from '@/components/forms/Field'
import { useAuthStore } from '@/store/authStore'
import { useReviewStore } from '@/store/reviewStore'
import { toast } from '@/store/toastStore'
import { STATE_MESSAGES } from '@/utils/literaryMessages'
import { formatNumber } from '@/utils/format'
import ReviewCard from './ReviewCard'

const MAX = 3000

function ReviewForm({ book, user, existing, onDone }) {
  const save = useReviewStore((s) => s.save)
  const [rating, setRating] = useState(existing?.rating || 0)
  const [text, setText] = useState(existing?.text || '')
  const [spoiler, setSpoiler] = useState(existing?.spoiler || false)
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    if (!rating) return setError('Choose a star rating first.')
    save({ book, user, rating, text, spoiler })
    toast.success(existing ? 'Review updated' : 'Review published', book.title)
    onDone()
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-line bg-surface p-5" noValidate>
      <StarInput value={rating} onChange={(n) => (setRating(n), setError(''))} label="Your rating" />
      {error && <p role="alert" className="mt-1 text-sm text-[#9f505e] dark:text-tulip">{error}</p>}
      <label htmlFor="review-text" className="mt-5 block text-sm font-medium text-heading">
        Your review <span className="font-normal text-ink-faint">(optional)</span>
      </label>
      <textarea
        id="review-text"
        rows={5}
        maxLength={MAX}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="What stayed with you?"
        className={`${inputClass} mt-1.5 resize-y`}
      />
      <p className="mt-1 text-right text-xs text-ink-faint tabular-nums">
        {formatNumber(text.length)} / {formatNumber(MAX)}
      </p>
      <label className="mt-2 inline-flex cursor-pointer items-center gap-2.5 text-sm text-ink">
        <input type="checkbox" checked={spoiler} onChange={(e) => setSpoiler(e.target.checked)} className="size-4 accent-[var(--primary)]" />
        It contains spoilers
      </label>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button type="submit">{existing ? 'Save changes' : 'Publish review'}</Button>
        <Button variant="ghost" onClick={onDone}>Cancel</Button>
      </div>
    </form>
  )
}

/**
 * DAISELLE reader reviews for one book. Only real reviews written by signed-in
 * readers are shown; until the server opens these are the ones written in
 * this browser.
 */
export default function BookReviews({ book }) {
  const location = useLocation()
  const user = useAuthStore((s) => s.user)
  const all = useReviewStore((s) => s.reviews)
  const remove = useReviewStore((s) => s.remove)
  const reviews = useMemo(() => all.filter((r) => r.bookId === book.id), [all, book.id])
  const mine = user && reviews.find((r) => r.userId === user.id)
  const others = reviews.filter((r) => r !== mine)
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)

  const average = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className="text-2xl">DAISELLE reader reviews</h3>
        {average != null && (
          <p className="text-sm text-ink-soft">
            {average.toFixed(1)} average from {reviews.length === 1 ? '1 review' : `${formatNumber(reviews.length)} reviews`} on DAISELLE
          </p>
        )}
      </div>
      <p className="mt-1 text-sm text-ink-faint">Reviews written here are kept in this browser until the DAISELLE server opens.</p>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {!user ? (
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-line-strong p-5 lg:col-span-2">
            <p className="text-ink-soft">{reviews.length ? 'Sign in to add your own review.' : STATE_MESSAGES.noReviews}</p>
            <Button to={`/login?next=${encodeURIComponent(location.pathname)}`} variant="secondary" size="sm">
              Sign in to write a review
            </Button>
          </div>
        ) : editing || !mine ? (
          editing || reviews.length === 0 ? (
            <div className="lg:col-span-2">
              <ReviewForm key={mine?.id || 'new'} book={book} user={user} existing={mine} onDone={() => setEditing(false)} />
            </div>
          ) : (
            <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-line-strong p-5 lg:col-span-2">
              <p className="text-ink-soft">You haven’t reviewed this book yet.</p>
              <Button size="sm" onClick={() => setEditing(true)}>Write a review</Button>
            </div>
          )
        ) : (
          <ReviewCard
            review={mine}
            actions={
              <>
                <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>Edit</Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirming(true)}>Delete</Button>
              </>
            }
          />
        )}
        {others.map((r) => (
          <ReviewCard key={r.id} review={r} />
        ))}
      </div>

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => {
          remove(mine.id)
          setConfirming(false)
          toast.info('Review deleted', book.title)
        }}
        title="Delete your review?"
        message="Your rating and words for this book will be removed. This can’t be undone."
        confirmLabel="Delete review"
        tone="danger"
      />
    </div>
  )
}

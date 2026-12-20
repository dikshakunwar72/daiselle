import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import Button from '@/components/common/Button'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import { StarInput } from '@/components/common/Rating'
import { inputClass } from '@/components/forms/Field'
import { useAuthStore } from '@/store/authStore'
import { SERVER_ENABLED, toFriendlyError } from '@/services/apiClient'
import { toast } from '@/store/toastStore'
import { STATE_MESSAGES } from '@/utils/literaryMessages'
import { formatNumber } from '@/utils/format'
import ReviewCard from './ReviewCard'
import { deleteReview, saveReview } from './useReviews'
import ReportReview from './ReportReview'

const MAX = 3000

function ReviewForm({ book, user, existing, onDone }) {
  const [rating, setRating] = useState(existing?.rating || 0)
  const [text, setText] = useState(existing?.text || '')
  const [spoiler, setSpoiler] = useState(existing?.spoiler || false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!rating) return setError('Choose a star rating first.')
    setBusy(true)
    try {
      await saveReview({ book, user, rating, text, spoiler })
      toast.success(existing ? 'Review updated' : 'Review published', book.title)
      onDone()
    } catch (err) {
      setError(toFriendlyError(err) || 'Your review wasn’t saved. Please try again.')
      setBusy(false)
    }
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
        <Button type="submit" disabled={busy}>
          {busy ? 'Saving…' : existing ? 'Save changes' : 'Publish review'}
        </Button>
        <Button variant="ghost" onClick={onDone}>Cancel</Button>
      </div>
    </form>
  )
}

/**
 * DAISELLE reader reviews for one book (from useBookReviews). Only real
 * reviews written by signed-in readers are shown.
 */
export default function BookReviews({ book, data }) {
  const location = useLocation()
  const user = useAuthStore((s) => s.user)
  const { reviews, mine, count, average, hasMore, loadingMore, loadMore } = data
  const others = reviews.filter((r) => r.id !== mine?.id)
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className="text-2xl">DAISELLE reader reviews</h3>
        {average != null && (
          <p className="text-sm text-ink-soft">
            {Number(average).toFixed(1)} average from {count === 1 ? '1 review' : `${formatNumber(count)} reviews`} on DAISELLE
          </p>
        )}
      </div>
      <p className="mt-1 text-sm text-ink-faint">
        {SERVER_ENABLED
          ? 'Written by readers with a DAISELLE account. Everyone who opens this book sees them.'
          : 'This copy of DAISELLE runs without its server, so reviews written here stay in this browser.'}
      </p>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {!user ? (
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-line-strong p-5 lg:col-span-2">
            <p className="text-ink-soft">{count ? 'Sign in to add your own review.' : STATE_MESSAGES.noReviews}</p>
            <Button to={`/login?next=${encodeURIComponent(location.pathname)}`} variant="secondary" size="sm">
              Sign in to write a review
            </Button>
          </div>
        ) : editing || !mine ? (
          editing || count === 0 ? (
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
          <ReviewCard key={r.id} review={r} actions={SERVER_ENABLED && user ? <ReportReview review={r} /> : null} />
        ))}
      </div>
      {hasMore && (
        <div className="mt-6 flex justify-center">
          <Button variant="secondary" onClick={loadMore} disabled={loadingMore}>
            {loadingMore ? 'Loading…' : 'Show more reviews'}
          </Button>
        </div>
      )}

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={async () => {
          try {
            await deleteReview(mine)
            toast.info('Review deleted', book.title)
          } catch (err) {
            toast.error('Couldn’t delete your review', toFriendlyError(err) || undefined)
          }
          setConfirming(false)
        }}
        title="Delete your review?"
        message="Your rating and words for this book will be removed. This can’t be undone."
        confirmLabel="Delete review"
        tone="danger"
      />
    </div>
  )
}

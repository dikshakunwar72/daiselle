import { EmptyState } from '@/components/common/States'
import Button from '@/components/common/Button'
import { Daisy } from '@/components/botanical/Flowers'
import ReviewCard from '@/components/reviews/ReviewCard'
import { useReviewStore } from '@/store/reviewStore'
import { STATE_MESSAGES } from '@/utils/literaryMessages'
import { HomeSection } from './shared'

/*
 * 15. Recently reviewed books.
 * Shows DAISELLE reader reviews only: real reviews written by signed-in
 * readers. Until the server opens, that means the reviews written in this
 * browser. No samples are ever shown.
 */
export default function ReviewsSection() {
  const reviews = useReviewStore((s) => s.reviews)
  const latest = [...reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3)
  return (
    <HomeSection
      id="recent-reviews"
      eyebrow="Recently reviewed"
      title="What DAISELLE readers are saying"
      intro="Thoughts from readers in this garden."
    >
      {latest.length ? (
        <ul className="grid gap-4 md:grid-cols-3">
          {latest.map((r) => (
            <li key={r.id}>
              <ReviewCard review={r} showBook className="h-full" />
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-card border border-dashed border-line-strong bg-surface/60">
          <EmptyState
            flower={Daisy}
            title="No reviews yet"
            message={STATE_MESSAGES.noReviews}
            action={<Button to="/register" variant="secondary">Become the first reviewer</Button>}
          />
        </div>
      )}
    </HomeSection>
  )
}

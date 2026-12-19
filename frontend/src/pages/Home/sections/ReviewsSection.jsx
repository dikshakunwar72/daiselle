import { EmptyState, Skeleton } from '@/components/common/States'
import Button from '@/components/common/Button'
import { Daisy } from '@/components/botanical/Flowers'
import ReviewCard from '@/components/reviews/ReviewCard'
import { useRecentReviews } from '@/components/reviews/useReviews'
import { STATE_MESSAGES } from '@/utils/literaryMessages'
import { HomeSection } from './shared'

/*
 * 15. Recently reviewed books.
 * Shows DAISELLE reader reviews only: real reviews written by signed-in
 * readers (shared through the server, or this browser's own without it).
 * No samples are ever shown.
 */
export default function ReviewsSection() {
  const { status, reviews: latest } = useRecentReviews(3)
  return (
    <HomeSection
      id="recent-reviews"
      eyebrow="Recently reviewed"
      title="What DAISELLE readers are saying"
      intro="Thoughts from readers in this garden."
    >
      {status === 'loading' ? (
        <div className="grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-44 rounded-card" />
          ))}
        </div>
      ) : latest.length ? (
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

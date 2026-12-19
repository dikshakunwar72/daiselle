import { EmptyState } from '@/components/common/States'
import Button from '@/components/common/Button'
import { Daisy } from '@/components/botanical/Flowers'
import { STATE_MESSAGES } from '@/utils/literaryMessages'
import { HomeSection } from './shared'

/*
 * 15. Recently reviewed books.
 * Shows DAISELLE community reviews only. There are none until accounts
 * exist (Step 8), so this honestly says so instead of showing samples.
 */
export default function ReviewsSection() {
  return (
    <HomeSection
      id="recent-reviews"
      eyebrow="Recently reviewed"
      title="What DAISELLE readers are saying"
      intro="Thoughts from readers in this garden."
    >
      <div className="rounded-card border border-dashed border-line-strong bg-surface/60">
        <EmptyState
          flower={Daisy}
          title="No reviews yet"
          message={STATE_MESSAGES.noReviews}
          action={<Button to="/register" variant="secondary">Become the first reviewer</Button>}
        />
      </div>
    </HomeSection>
  )
}

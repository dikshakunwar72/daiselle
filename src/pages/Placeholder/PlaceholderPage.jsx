import { useParams } from 'react-router'
import PageHeader from '@/components/common/PageHeader'
import { GrowingNotice } from '@/components/common/States'
import Button from '@/components/common/Button'
import { GENRE_MESSAGES, PAGE_MESSAGES } from '@/utils/literaryMessages'
import { GENRE_LINKS } from '@/utils/navigation'

/**
 * Temporary page shown until each section is built.
 * Navigation, breadcrumbs and messages already work.
 */
export default function PlaceholderPage({ title, eyebrow, crumbs, message, flower, step, description }) {
  return (
    <>
      <PageHeader
        crumbs={crumbs || [{ label: title }]}
        eyebrow={eyebrow}
        title={title}
        message={message}
        flower={flower}
      />
      <section className="container-garden py-14">
        <div className="max-w-2xl space-y-6">
          {description && <p className="text-lg text-ink-soft">{description}</p>}
          <GrowingNotice>
            This part of the garden is still growing.{step ? ` It is planned for Step ${step} of the build.` : ''}
          </GrowingNotice>
          <Button to="/" variant="secondary">Back to the garden</Button>
        </div>
      </section>
    </>
  )
}

/** Placeholder for /genres/:slug that already shows the genre's own message. */
export function GenrePlaceholderPage() {
  const { slug } = useParams()
  const genre = GENRE_LINKS.find((g) => g.to === `/genres/${slug}`)
  const label = genre?.label || slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  return (
    <PlaceholderPage
      title={label}
      eyebrow="Genre"
      crumbs={[{ label: 'Genres', to: '/genres' }, { label }]}
      message={GENRE_MESSAGES[slug] || PAGE_MESSAGES.genres}
      flower="lavender"
      step={6}
    />
  )
}

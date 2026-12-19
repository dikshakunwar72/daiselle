import PageHeader from '@/components/common/PageHeader'
import { GrowingNotice } from '@/components/common/States'
import Button from '@/components/common/Button'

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

import PageHeader from '@/components/common/PageHeader'
import SourceNote from '@/components/common/SourceNote'
import SubjectTile from '@/components/subjects/SubjectTile'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { COLLECTION_PAGES } from '@/pages/Subjects/subjectPages'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'

/** /collections */
export default function CollectionsPage() {
  useDocumentTitle('Collections')
  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Collections' }]}
        eyebrow="Collections"
        title="Curated Collections"
        intro="Ten shelves gathered around a feeling or an idea, each filled from a real Open Library subject."
        message={PAGE_MESSAGES.collections}
        flower="daisy"
      />
      <section aria-labelledby="collections-title" className="container-garden py-12 md:py-16">
        <h2 id="collections-title" className="sr-only">All collections</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COLLECTION_PAGES.map((c) => (
            <li key={c.slug}>
              <SubjectTile to={`/collections/${c.slug}`} label={c.label} line={c.intro} subjectKey={c.key} flower={c.flower} tone={c.tone} />
            </li>
          ))}
        </ul>
        <SourceNote source="Open Library" url="https://openlibrary.org/subjects" note="work counts per subject" className="mt-8" />
      </section>
    </>
  )
}

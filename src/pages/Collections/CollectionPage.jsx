import { useParams } from 'react-router'
import SubjectPage from '@/components/subjects/SubjectPage'
import { EmptyState } from '@/components/common/States'
import Button from '@/components/common/Button'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { COLLECTION_PAGES } from '@/pages/Subjects/subjectPages'

function UnknownCollection() {
  useDocumentTitle('Collection not found')
  return (
    <div className="container-garden py-20">
      <EmptyState title="We don’t have that collection" message="Browse every collection instead." action={<Button to="/collections">All collections</Button>} />
    </div>
  )
}

/** /collections/:key */
export default function CollectionPage() {
  const { key } = useParams()
  const page = COLLECTION_PAGES.find((c) => c.slug === key)
  if (!page) return <UnknownCollection />
  return <SubjectPage key={page.slug} page={page} crumbs={[{ label: 'Collections', to: '/collections' }, { label: page.label }]} />
}

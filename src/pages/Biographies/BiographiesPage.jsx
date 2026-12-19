import SubjectPage from '@/components/subjects/SubjectPage'
import { BIOGRAPHIES_PAGE } from '@/pages/Subjects/subjectPages'

/** /biographies */
export default function BiographiesPage() {
  return <SubjectPage page={BIOGRAPHIES_PAGE} crumbs={[{ label: 'Biographies' }]} />
}

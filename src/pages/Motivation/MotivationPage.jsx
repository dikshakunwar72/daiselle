import SubjectPage from '@/components/subjects/SubjectPage'
import { MOTIVATION_PAGE } from '@/pages/Subjects/subjectPages'

/** /motivation */
export default function MotivationPage() {
  return <SubjectPage page={MOTIVATION_PAGE} crumbs={[{ label: 'Motivation & growth' }]} />
}

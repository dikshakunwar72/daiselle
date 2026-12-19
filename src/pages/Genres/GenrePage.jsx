import { Navigate, useParams } from 'react-router'
import SubjectPage from '@/components/subjects/SubjectPage'
import { EmptyState } from '@/components/common/States'
import Button from '@/components/common/Button'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { GENRE_ALIASES, GENRE_PAGES } from '@/pages/Subjects/subjectPages'

function UnknownGenre() {
  useDocumentTitle('Genre not found')
  return (
    <div className="container-garden py-20">
      <EmptyState title="We don’t have that shelf" message="Browse every genre instead." action={<Button to="/genres">All genres</Button>} />
    </div>
  )
}

/** /genres/:slug */
export default function GenrePage() {
  const { slug } = useParams()
  if (GENRE_ALIASES[slug]) return <Navigate to={`/genres/${GENRE_ALIASES[slug]}`} replace />
  if (slug === 'biography') return <Navigate to="/biographies" replace />
  const genre = GENRE_PAGES.find((g) => g.slug === slug)
  if (!genre) return <UnknownGenre />
  return <SubjectPage key={genre.slug} page={genre} eyebrow="Genre" crumbs={[{ label: 'Genres', to: '/genres' }, { label: genre.label }]} />
}

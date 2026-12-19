import PageHeader from '@/components/common/PageHeader'
import SectionHeading from '@/components/common/SectionHeading'
import SourceNote from '@/components/common/SourceNote'
import SubjectTile from '@/components/subjects/SubjectTile'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { BIOGRAPHIES_PAGE, GENRE_PAGES, MOTIVATION_PAGE } from '@/pages/Subjects/subjectPages'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'

/** /genres: every genre shelf, with live work counts from Open Library. */
export default function GenresPage() {
  useDocumentTitle('Genres')
  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Genres' }]}
        eyebrow="Every season of the garden"
        title="Genres"
        intro="Choose a shelf to see its most-loved books, its themes, its authors and how it has grown."
        message={PAGE_MESSAGES.genres}
        flower="lavender"
      />

      <section aria-labelledby="genres-title" className="container-garden py-12 md:py-16">
        <h2 id="genres-title" className="sr-only">All genres</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {GENRE_PAGES.map((g, i) => (
            <li key={g.slug} className={i === 0 ? 'sm:col-span-2 lg:row-span-2' : i === 5 ? 'lg:col-span-2' : ''}>
              <SubjectTile
                to={`/genres/${g.slug}`}
                label={g.label}
                line={g.message}
                subjectKey={g.key}
                flower={g.flower}
                tone={g.tone}
                featured={i === 0}
              />
            </li>
          ))}
        </ul>
        <SourceNote source="Open Library" url="https://openlibrary.org/subjects" note="work counts per subject" className="mt-8" />
      </section>

      <section aria-labelledby="real-title" className="container-garden pb-12 md:pb-16">
        <SectionHeading id="real-title" title="Real lives & growth" intro="Two shelves of true stories and fresh starts." />
        <ul className="grid gap-4 md:grid-cols-2">
          {[BIOGRAPHIES_PAGE, MOTIVATION_PAGE].map((p) => (
            <li key={p.slug}>
              <SubjectTile to={`/${p.slug}`} label={p.label} line={p.message} subjectKey={p.key} flower={p.flower} tone={p.tone} />
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

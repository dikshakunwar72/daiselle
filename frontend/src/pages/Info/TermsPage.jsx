import { Link } from 'react-router'
import PageHeader from '@/components/common/PageHeader'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { TMDB_SOURCE } from '@/services/tmdb'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import { ProseLayout, ProseSection, ext } from './Prose'

const UPDATED = '20 December 2026'

const SECTIONS = [
  { id: 'using', title: 'Using DAISELLE' },
  { id: 'reviews', title: 'Writing reviews' },
  { id: 'content', title: 'Whose content is whose' },
  { id: 'accuracy', title: 'Accuracy' },
  { id: 'changes', title: 'Changes' },
]

/** /terms */
export default function TermsPage() {
  useDocumentTitle('Terms of Use')
  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Terms of Use' }]}
        eyebrow="Legal"
        title="Terms of Use"
        intro="The few simple rules for using DAISELLE."
        message={PAGE_MESSAGES.terms}
        flower="daisy"
      />
      <ProseLayout sections={SECTIONS} updated={UPDATED}>
        <ProseSection id="using" title="Using DAISELLE">
          <p>
            DAISELLE is free to use for reading, discovering and keeping your own journal. Please don’t try to break the
            site, overload the services it relies on, or use it to collect other people’s information.
          </p>
        </ProseSection>

        <ProseSection id="reviews" title="Writing reviews">
          <ul>
            <li>Review books you have read, in your own words.</li>
            <li>Be kind to other readers and to authors. Disagree with books, not with people.</li>
            <li>Mark reviews that reveal the plot as containing spoilers.</li>
            <li>No hate, harassment, advertising, or reviews written for pay or in exchange for favours.</li>
            <li>Never post someone else’s private information.</li>
          </ul>
          <p>
            Your reviews stay yours. By publishing one you let DAISELLE show it on the site. You can edit or delete it at any
            time.
          </p>
        </ProseSection>

        <ProseSection id="content" title="Whose content is whose">
          <ul>
            <li>
              Book data and covers come from <a href="https://openlibrary.org" {...ext}>Open Library</a>, and belong to their
              publishers and contributors.
            </li>
            <li>
              Character, film and author facts come from <a href="https://www.wikidata.org" {...ext}>Wikidata</a>, shared
              freely under CC0. Pictures from Wikimedia Commons keep their own licences, linked beside each one.
            </li>
            <li>{TMDB_SOURCE.notice}</li>
            <li>DAISELLE’s design, illustrations and code are its own.</li>
          </ul>
        </ProseSection>

        <ProseSection id="accuracy" title="Accuracy">
          <p>
            DAISELLE shows what its sources publish and names them, but it can’t promise that every date, rating or credit is
            correct or complete. If you spot a mistake, <Link to="/contact">here’s how to get it fixed</Link>.
          </p>
          <p>
            The site is provided as it is, without guarantees. Download a backup of your journal from your{' '}
            <Link to="/journal">Reading Journal</Link> now and then, so you always have your own copy.
          </p>
        </ProseSection>

        <ProseSection id="changes" title="Changes">
          <p>
            These terms may change as DAISELLE grows. The date at the side of this page always shows the latest version. How
            your information is handled is explained on the <Link to="/privacy">privacy page</Link>.
          </p>
        </ProseSection>
      </ProseLayout>
    </>
  )
}

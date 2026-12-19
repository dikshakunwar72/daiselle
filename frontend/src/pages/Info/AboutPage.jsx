import { Link } from 'react-router'
import PageHeader from '@/components/common/PageHeader'
import Button from '@/components/common/Button'
import { GithubIcon } from '@/components/common/Icons'
import { FLOWERS } from '@/components/botanical/Flowers'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { TMDB_SOURCE } from '@/services/tmdb'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import { PROJECT_REPO } from '@/utils/navigation'
import { ProseLayout, ProseSection, ext } from './Prose'
import { SERVER_ENABLED } from '@/services/apiClient'

const SECTIONS = [
  { id: 'what', title: 'What DAISELLE is' },
  { id: 'sources', title: 'Where everything comes from' },
  { id: 'promise', title: 'Our promise about ratings' },
  { id: 'flowers', title: 'The five flowers' },
  { id: 'built', title: 'How it’s built' },
]

const SOURCES = [
  { name: 'Open Library', url: 'https://openlibrary.org', what: 'Books, covers, editions, authors, subjects, reading-list counts and star ratings from its readers.' },
  { name: 'Wikidata', url: 'https://www.wikidata.org', what: 'Fictional characters, films and series based on books, cast and crew, author facts and where books come from.' },
  { name: 'Wikimedia Commons', url: 'https://commons.wikimedia.org', what: 'Pictures of characters, with a link to each picture’s page and licence.' },
  { name: 'TMDB', url: TMDB_SOURCE.url, what: 'Film posters, summaries and audience ratings, when the site is connected to it. ' + TMDB_SOURCE.notice },
  { name: 'DAISELLE readers', url: null, what: 'Reviews, shelves, quotes and goals written by readers on this site.' },
]

/** /about */
export default function AboutPage() {
  useDocumentTitle('About')
  return (
    <>
      <PageHeader
        crumbs={[{ label: 'About' }]}
        eyebrow="Our garden"
        title="About DAISELLE"
        intro="A literary encyclopedia and book-to-screen guide, built so that every fact on it can be traced back to where it came from."
        message={PAGE_MESSAGES.about}
        flower="daisy"
      />
      <ProseLayout sections={SECTIONS}>
        <ProseSection id="what" title="What DAISELLE is">
          <p>
            DAISELLE is a place to wander through books: who wrote them, the characters who live in them, the countries they
            come from and the films and series they became. You can keep a reading journal, save the lines you love and
            review the books you finish.
          </p>
          <p>
            It is an independent project, built step by step and shared openly on GitHub. It isn’t connected to any
            publisher, bookshop or film studio.
          </p>
        </ProseSection>

        <ProseSection id="sources" title="Where everything comes from">
          <p>DAISELLE doesn’t write its own book data. It shows what these open sources publish, and names them on every page:</p>
          <dl className="divide-y divide-line rounded-card border border-line bg-surface">
            {SOURCES.map((s) => (
              <div key={s.name} className="grid gap-1 p-4 sm:grid-cols-[10rem_1fr] sm:gap-4">
                <dt className="font-medium text-heading">
                  {s.url ? (
                    <a href={s.url} {...ext}>
                      {s.name}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    s.name
                  )}
                </dt>
                <dd className="text-ink-soft">{s.what}</dd>
              </div>
            ))}
          </dl>
          <p>
            Open Library and Wikidata are edited by volunteers, so now and then something is missing or wrong. When you spot
            a mistake, you can fix it at the source, and DAISELLE shows the fix too. <Link to="/contact">Here’s how.</Link>
          </p>
        </ProseSection>

        <ProseSection id="promise" title="Our promise about ratings">
          <ul>
            <li>A rating is shown only when a named source publishes it, together with that source and how many people rated.</li>
            <li>Ratings from different places are never blended into one made-up score.</li>
            <li>When there is no rating or review, the page says “Not available”. Nothing is invented to fill the space.</li>
            <li>Reviews come only from real readers who signed in and wrote them.</li>
          </ul>
        </ProseSection>

        <ProseSection id="flowers" title="The five flowers">
          <p>DAISELLE is drawn as a secret botanical library. Five flowers look after its rooms:</p>
          <ul className="!list-none !space-y-3 !pl-0">
            {FLOWERS.map(({ key, name, meaning, Component }) => (
              <li key={key} className="flex items-center gap-4 !pl-0">
                <Component size={44} className="shrink-0" />
                <span>
                  <span className="font-display text-xl font-semibold text-heading">{name}</span>
                  <span className="block text-ink-soft">{meaning}</span>
                </span>
              </li>
            ))}
          </ul>
        </ProseSection>

        <ProseSection id="built" title="How it’s built">
          <p>
            The website is made with React, Tailwind CSS and Zustand. Its server is built with Django REST Framework and
            PostgreSQL: it keeps accounts, journals and reviews safe, shares reviews between readers and holds the TMDB key
            so it never reaches your browser. {SERVER_ENABLED ? 'This copy of the site is connected to it.' : 'This copy of the site runs without it, so your journal is kept in your own browser.'}{' '}
            The <Link to="/privacy">privacy page</Link> explains exactly what that means.
          </p>
          <Button href={PROJECT_REPO} variant="secondary">
            <GithubIcon size={18} /> See the code on GitHub
          </Button>
        </ProseSection>
      </ProseLayout>
    </>
  )
}

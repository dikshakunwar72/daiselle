import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import PageHeader from '@/components/common/PageHeader'
import Button from '@/components/common/Button'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import { ProseLayout, ProseSection, ext } from './Prose'

const UPDATED = '20 December 2026'

const SECTIONS = [
  { id: 'short', title: 'The short version' },
  { id: 'browser', title: 'What stays in your browser' },
  { id: 'services', title: 'Services your browser talks to' },
  { id: 'accounts', title: 'Accounts and reviews' },
  { id: 'control', title: 'Your control' },
  { id: 'changes', title: 'Changes to this page' },
]

const STORED = [
  ['daiselle-theme', 'Whether you chose the light or dark garden.'],
  ['daiselle-accounts', 'Accounts created in this browser: name, email and a scrambled form of the password (a salted hash). The password itself is never saved.'],
  ['daiselle-session', 'Who is signed in right now.'],
  ['daiselle-shelf', 'Your shelves, reading progress and favorites.'],
  ['daiselle-journal', 'Your saved quotes and reading goals.'],
  ['daiselle-reviews', 'Reviews written in this browser.'],
  ['daiselle-recent-searches', 'Your last eight searches.'],
  ['daiselle-ol-cache', 'Recent search results from Open Library, kept for an hour so pages open faster.'],
]

const SERVICES = [
  ['Open Library (Internet Archive)', 'Books, covers, authors and searches.', 'https://archive.org/about/terms.php'],
  ['Wikidata and Wikimedia Commons', 'Characters, films, author facts and pictures.', 'https://foundation.wikimedia.org/wiki/Policy:Privacy_policy'],
  ['Google Fonts', 'The two typefaces the site is set in.', 'https://policies.google.com/privacy'],
  ['TMDB', 'Film posters and ratings, only when the site is connected to TMDB.', 'https://www.themoviedb.org/privacy-policy'],
]

/** Removes everything DAISELLE keeps in this browser. */
function eraseAll() {
  for (const key of Object.keys(localStorage)) if (key.startsWith('daiselle-')) localStorage.removeItem(key)
}

/** /privacy */
export default function PrivacyPage() {
  useDocumentTitle('Privacy')
  const [confirm, setConfirm] = useState(false)
  const navigate = useNavigate()
  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Privacy' }]}
        eyebrow="Legal"
        title="Privacy"
        intro="What DAISELLE keeps, where it keeps it, and who else your browser talks to."
        message={PAGE_MESSAGES.privacy}
        flower="lavender"
      />
      <ProseLayout sections={SECTIONS} updated={UPDATED}>
        <ProseSection id="short" title="The short version">
          <ul>
            <li>DAISELLE has no server yet, so nothing you do here is sent to DAISELLE.</li>
            <li>Your account, journal and reviews are kept only in this browser, on this device.</li>
            <li>There are no adverts, no tracking, no analytics and no cookies set by DAISELLE.</li>
          </ul>
        </ProseSection>

        <ProseSection id="browser" title="What stays in your browser">
          <p>
            DAISELLE uses your browser’s local storage, a small private space that only this site can read. Here is
            everything it keeps there:
          </p>
          <dl className="divide-y divide-line rounded-card border border-line bg-surface text-[0.95rem]">
            {STORED.map(([key, what]) => (
              <div key={key} className="grid gap-1 p-4 sm:grid-cols-[13rem_1fr] sm:gap-4">
                <dt className="font-medium break-all text-heading">{key}</dt>
                <dd className="text-ink-soft">{what}</dd>
              </div>
            ))}
          </dl>
          <p>
            Anyone who uses this browser on this device can open your journal, even after you sign out. On a shared
            computer, download a backup and use “Erase my DAISELLE data” below when you’re done.
          </p>
        </ProseSection>

        <ProseSection id="services" title="Services your browser talks to">
          <p>
            To show books, pictures and films, your browser fetches them straight from these services. Like any website,
            they can see your IP address and what was asked for. They never receive your journal, reviews or password.
          </p>
          <ul>
            {SERVICES.map(([name, what, url]) => (
              <li key={name}>
                <strong className="font-medium text-heading">{name}</strong>: {what}{' '}
                <a href={url} {...ext}>
                  Their privacy policy
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
          <p>Links to other sites, such as GitHub on the contact page, follow those sites’ own policies once you open them.</p>
        </ProseSection>

        <ProseSection id="accounts" title="Accounts and reviews">
          <p>
            For now an account is a profile in this browser. Your name appears next to the reviews you write. Reviews are
            not shared with other readers yet, because there is no server to share them through.
          </p>
          <p>
            When the DAISELLE server opens, this page will be updated first, explaining what moves to it and how it is
            protected. Nothing will move there without you choosing to.
          </p>
        </ProseSection>

        <ProseSection id="control" title="Your control">
          <ul>
            <li>
              Download a copy of your journal, or delete your account, from your <Link to="/journal">Reading Journal</Link>.
            </li>
            <li>Erase everything DAISELLE keeps in this browser with the button below.</li>
          </ul>
          <Button variant="danger" onClick={() => setConfirm(true)}>Erase my DAISELLE data</Button>
        </ProseSection>

        <ProseSection id="changes" title="Changes to this page">
          <p>If anything here changes, the date at the side of this page changes too.</p>
        </ProseSection>
      </ProseLayout>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          eraseAll()
          // reload so every part of the site forgets what it had in memory
          navigate('/')
          window.location.reload()
        }}
        title="Erase everything?"
        message="Your accounts, shelves, favorites, quotes, goals, reviews and settings in this browser will be deleted. Download a backup from your journal first if you want to keep them."
        confirmLabel="Erase everything"
        tone="danger"
      />
    </>
  )
}

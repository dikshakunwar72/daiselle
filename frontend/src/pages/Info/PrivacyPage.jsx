import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import PageHeader from '@/components/common/PageHeader'
import Button from '@/components/common/Button'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import { SERVER_ENABLED } from '@/services/apiClient'
import { ProseLayout, ProseSection, ext } from './Prose'

const UPDATED = '20 December 2026'

const SECTIONS = [
  { id: 'short', title: 'The short version' },
  ...(SERVER_ENABLED ? [{ id: 'server', title: 'What the DAISELLE server keeps' }] : []),
  { id: 'browser', title: 'What stays in your browser' },
  { id: 'services', title: 'Services your browser talks to' },
  { id: 'accounts', title: 'Accounts and reviews' },
  { id: 'control', title: 'Your control' },
  { id: 'changes', title: 'Changes to this page' },
]

const STORED = [
  ['daiselle-theme', 'Whether you chose the light or dark garden.'],
  ...(SERVER_ENABLED
    ? [
        ['daiselle-session', 'Who is signed in, and the two sign-in keys (tokens) the server gave this browser. Signing out cancels them.'],
        ['daiselle-shelf', 'Your shelves, reading progress and favorites: a working copy of your account’s, removed when you sign out.'],
        ['daiselle-journal', 'Your saved quotes and reading goals, kept the same way.'],
        ['daiselle-local-stash', 'A journal kept in this browser before you signed in, held aside until you add it to your account or sign out.'],
      ]
    : [
        ['daiselle-accounts', 'Accounts created in this browser: name, email and a scrambled form of the password (a salted hash). The password itself is never saved.'],
        ['daiselle-session', 'Who is signed in right now.'],
        ['daiselle-shelf', 'Your shelves, reading progress and favorites.'],
        ['daiselle-journal', 'Your saved quotes and reading goals.'],
        ['daiselle-reviews', 'Reviews written in this browser.'],
      ]),
  ['daiselle-recent-searches', 'Your last eight searches.'],
  ['daiselle-ol-cache', 'Recent search results from Open Library, kept for an hour so pages open faster.'],
  ['daiselle-ol-counts', 'How many books Open Library has in each language and genre, kept for a week because they take long to count.'],
]

const SERVICES = [
  ['Open Library (Internet Archive)', 'Books, covers, authors and searches.', 'https://archive.org/about/terms.php'],
  ['Wikidata and Wikimedia Commons', 'Characters, films, author facts and pictures.', 'https://foundation.wikimedia.org/wiki/Policy:Privacy_policy'],
  ['Google Fonts', 'The two typefaces the site is set in.', 'https://policies.google.com/privacy'],
  [
    'TMDB',
    SERVER_ENABLED
      ? 'Film posters and ratings, when the site is connected to TMDB. The DAISELLE server asks TMDB for the details; your browser loads the poster pictures from TMDB.'
      : 'Film posters and ratings, only when the site is connected to TMDB.',
    'https://www.themoviedb.org/privacy-policy',
  ],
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
          {SERVER_ENABLED ? (
            <ul>
              <li>Without an account, your journal stays in this browser and nothing about it is sent to DAISELLE.</li>
              <li>With an account, your journal and reviews are kept on the DAISELLE server so they follow you to any device.</li>
              <li>Reviews are public, with the name you chose. Everything else in your account is private to you.</li>
              <li>There are no adverts, no tracking, no analytics and no cookies set by DAISELLE.</li>
            </ul>
          ) : (
            <ul>
              <li>This copy of DAISELLE runs without its server, so nothing you do here is sent to DAISELLE.</li>
              <li>Your account, journal and reviews are kept only in this browser, on this device.</li>
              <li>There are no adverts, no tracking, no analytics and no cookies set by DAISELLE.</li>
            </ul>
          )}
        </ProseSection>

        {SERVER_ENABLED && (
          <ProseSection id="server" title="What the DAISELLE server keeps">
            <ul>
              <li>Your account: the name you chose, your email and the date you joined.</li>
              <li>
                Your password as a salted hash (PBKDF2), a scrambled form that can check a password but can’t be turned
                back into it.
              </li>
              <li>Your shelves, reading progress, favorites, saved quotes and reading goals.</li>
              <li>Your reviews: the stars, your words, and whether they contain spoilers.</li>
            </ul>
            <p>
              It keeps nothing else about you: no location, no browsing history and no record of the books you look at.
              Deleting your account removes all of it from the server straight away.
            </p>
          </ProseSection>
        )}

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
            {SERVER_ENABLED
              ? 'While you are signed in, anyone using this browser can open your journal. Signing out removes your account’s journal from this browser.'
              : 'Anyone who uses this browser on this device can open your journal, even after you sign out. On a shared computer, download a backup and use “Erase my DAISELLE data” below when you’re done.'}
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
          {SERVER_ENABLED ? (
            <>
              <p>
                Your name appears next to the reviews you write, and every reader can see them. Your email is never shown to
                anyone.
              </p>
              <p>
                If you kept a journal in this browser before you signed in, it is not uploaded on its own. Your Reading
                Journal asks first, and only adds it if you say so.
              </p>
            </>
          ) : (
            <p>
              In this copy of DAISELLE an account is a profile in this browser. Your name appears next to the reviews you
              write. Reviews are not shared with other readers, because there is no server to share them through.
            </p>
          )}
        </ProseSection>

        <ProseSection id="control" title="Your control">
          <ul>
            <li>
              Download a copy of your journal, or delete your account, from your <Link to="/journal">Reading Journal</Link>.
            </li>
            <li>
              Erase everything DAISELLE keeps in this browser with the button below.
              {SERVER_ENABLED && ' This signs you out on this browser but doesn’t touch your account on the server.'}
            </li>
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

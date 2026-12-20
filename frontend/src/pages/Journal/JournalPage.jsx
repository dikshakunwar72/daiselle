import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import PageHeader from '@/components/common/PageHeader'
import Button from '@/components/common/Button'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import { EmptyState } from '@/components/common/States'
import { QuoteIcon } from '@/components/common/Icons'
import { Lavender, Sunflower } from '@/components/botanical/Flowers'
import Field, { PasswordInput } from '@/components/forms/Field'
import { validateNewPassword } from '@/services/auth'
import { describeAuthError } from '@/pages/Auth/authRedirect'
import ProgressBar from '@/components/journal/ProgressBar'
import ShelfRow from '@/components/journal/ShelfRow'
import ReviewCard from '@/components/reviews/ReviewCard'
import { byRecent, downloadBackup, finishedIn, restoreBackup } from '@/components/journal/journalData'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useAuthStore } from '@/store/authStore'
import { useJournalStore } from '@/store/journalStore'
import { useReviewStore } from '@/store/reviewStore'
import { SERVER_ENABLED, toFriendlyError } from '@/services/apiClient'
import { hideStashOffer, importStash, isSyncing, stashSize, useLocalStash } from '@/services/journalSync'
import { useMyReviews } from '@/components/reviews/useReviews'
import { STATUSES, useShelfStore } from '@/store/shelfStore'
import { toast } from '@/store/toastStore'
import { PAGE_MESSAGES, STATE_MESSAGES } from '@/utils/literaryMessages'
import { formatDate, formatNumber } from '@/utils/format'
import { cx } from '@/utils/cx'

const YEAR = new Date().getFullYear()

function Stats({ entries, quotes, favorites }) {
  const items = [
    { label: 'On your shelf', value: entries.length },
    { label: 'Reading now', value: entries.filter((e) => e.status === 'reading').length },
    { label: `Finished in ${YEAR}`, value: finishedIn(entries, YEAR).length },
    { label: 'Saved quotes', value: quotes.length, to: '/journal/quotes' },
    { label: 'Favorites', value: favorites, to: '/favorites' },
  ]
  return (
    <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line lg:grid-cols-5">
      {items.map((i, n) => (
        <div key={i.label} className={cx('bg-surface p-5', n === items.length - 1 && 'col-span-2 lg:col-span-1')}>
          <dt className="text-sm text-ink-soft">{i.to ? <Link to={i.to} className="hover:underline">{i.label}</Link> : i.label}</dt>
          <dd className="mt-1 font-display text-4xl font-semibold text-heading tabular-nums">{formatNumber(i.value)}</dd>
        </div>
      ))}
    </dl>
  )
}

function Shelves({ entries }) {
  const [tab, setTab] = useState(() => (entries.some((e) => e.status === 'reading') ? 'reading' : 'want'))
  const list = entries.filter((e) => e.status === tab).sort(byRecent)
  return (
    <section aria-labelledby="shelves-title" className="min-w-0">
      <h2 id="shelves-title" className="text-3xl md:text-4xl">Your shelves</h2>
      <div role="tablist" aria-label="Shelves" className="mt-5 flex flex-wrap gap-2">
        {STATUSES.map((s) => {
          const count = entries.filter((e) => e.status === s.value).length
          const active = tab === s.value
          return (
            <button
              key={s.value}
              role="tab"
              type="button"
              id={`tab-${s.value}`}
              aria-selected={active}
              aria-controls="shelf-panel"
              onClick={() => setTab(s.value)}
              className={cx(
                'h-10 rounded-full px-4 text-sm font-medium transition',
                active ? 'bg-primary text-primary-ink shadow-soft' : 'border border-line-strong text-heading hover:bg-primary-wash',
              )}
            >
              {s.label} <span className="tabular-nums opacity-75">{count}</span>
            </button>
          )
        })}
      </div>
      <div id="shelf-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {list.length ? (
          <ul className="mt-2 divide-y divide-line">
            {list.map((e) => (
              <ShelfRow key={e.id} entry={e} />
            ))}
          </ul>
        ) : (
          <EmptyState
            title={tab === 'reading' ? 'Nothing open right now' : tab === 'finished' ? 'No finished books yet' : 'Your shelf is empty'}
            message={STATE_MESSAGES.emptyShelf}
            action={<Button to="/discover" variant="secondary">Find a book</Button>}
            className="!py-10"
          />
        )}
      </div>
    </section>
  )
}

function GoalCard({ entries }) {
  const goal = useJournalStore((s) => s.goals[YEAR])
  const done = finishedIn(entries, YEAR).length
  return (
    <section aria-labelledby="goal-title" className="relative overflow-hidden rounded-card border border-line bg-surface p-6">
      <Sunflower size={84} aria-hidden="true" className="pointer-events-none absolute -right-4 -bottom-4 opacity-50" />
      <h2 id="goal-title" className="font-sans text-sm font-semibold text-ink-soft">{YEAR} reading goal</h2>
      {goal ? (
        <>
          <p className="mt-2 font-display text-4xl font-semibold text-heading tabular-nums">
            {done} <span className="text-2xl text-ink-faint">of {goal} books</span>
          </p>
          <ProgressBar value={done} max={goal} label={`${done} of ${goal} books read in ${YEAR}`} className="mt-4 mr-16" />
        </>
      ) : (
        <p className="mt-2 text-ink-soft">No goal set for {YEAR} yet.</p>
      )}
      <Button to="/journal/goals" size="sm" variant="secondary" className="mt-5">
        {goal ? 'See your year' : 'Set a goal'}
      </Button>
    </section>
  )
}

function QuotesCard() {
  const quotes = useJournalStore((s) => s.quotes)
  const q = quotes[0]
  return (
    <section aria-labelledby="quote-title" className="rounded-card border border-line bg-surface p-6">
      <h2 id="quote-title" className="flex items-center gap-2 font-sans text-sm font-semibold text-ink-soft">
        <QuoteIcon size={16} /> Latest saved quote
      </h2>
      {q ? (
        <figure className="mt-3">
          <blockquote className="line-clamp-5 font-literary text-xl leading-snug text-heading">“{q.text}”</blockquote>
          <figcaption className="mt-2 text-sm text-ink-soft">
            {[q.author, q.bookTitle].filter(Boolean).join(', ') || 'Source not noted'}
          </figcaption>
        </figure>
      ) : (
        <p className="mt-2 text-ink-soft">Lines you save will gather here.</p>
      )}
      <Button to="/journal/quotes" size="sm" variant="secondary" className="mt-5">
        {q ? `All quotes (${quotes.length})` : 'Save a quote'}
      </Button>
    </section>
  )
}

function YourReviews() {
  const { status, reviews: mine } = useMyReviews()
  if (status === 'loading') return null
  return (
    <section aria-labelledby="my-reviews-title" className="container-garden py-12">
      <h2 id="my-reviews-title" className="text-3xl md:text-4xl">Your reviews</h2>
      {mine.length ? (
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {mine.map((r) => (
            <li key={r.id}>
              <ReviewCard review={r} showBook />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-ink-soft">You haven’t reviewed a book yet. Open any book and scroll to “Ratings & reviews”.</p>
      )}
    </section>
  )
}

function ChangePassword() {
  const changePassword = useAuthStore((s) => s.changePassword)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ current: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  if (!open) {
    return (
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Change password
      </Button>
    )
  }
  return (
    <form
      noValidate
      className="w-full space-y-4"
      onSubmit={async (e) => {
        e.preventDefault()
        const found = { ...(form.current ? {} : { current: 'Enter your current password.' }), ...validateNewPassword(form) }
        setErrors(found)
        if (Object.keys(found).length) return
        setBusy(true)
        try {
          await changePassword({ current: form.current, password: form.password })
          toast.success('Password changed', 'Your other devices were signed out.')
          setForm({ current: '', password: '', confirm: '' })
          setOpen(false)
        } catch (err) {
          const { fields, failure } = describeAuthError(err, 'password')
          setErrors(fields)
          if (failure) toast.error('Couldn’t change your password', failure)
        }
        setBusy(false)
      }}
    >
      <Field label="Current password" error={errors.current}>
        {(p) => <PasswordInput {...p} autoComplete="current-password" value={form.current} onChange={set('current')} />}
      </Field>
      <Field label="New password" hint="At least 8 characters, with a letter and a number." error={errors.password}>
        {(p) => <PasswordInput {...p} autoComplete="new-password" value={form.password} onChange={set('password')} />}
      </Field>
      <Field label="Confirm new password" error={errors.confirm}>
        {(p) => <PasswordInput {...p} autoComplete="new-password" value={form.confirm} onChange={set('confirm')} />}
      </Field>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save new password'}</Button>
        <Button variant="ghost" onClick={() => (setOpen(false), setErrors({}))} disabled={busy}>Cancel</Button>
      </div>
    </form>
  )
}

function AccountSection({ user }) {
  const navigate = useNavigate()
  const rename = useAuthStore((s) => s.rename)
  const logout = useAuthStore((s) => s.logout)
  const deleteAccount = useAuthStore((s) => s.deleteAccount)
  const renameAuthor = useReviewStore((s) => s.renameAuthor)
  const removeByUser = useReviewStore((s) => s.removeByUser)
  const [name, setName] = useState(user.name)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const nameError = !name.trim() ? 'Enter a name.' : name.trim().length > 40 ? 'Keep it under 40 characters.' : ''

  return (
    <section aria-labelledby="account-title" className="rounded-card border border-line bg-surface p-6">
      <h2 id="account-title" className="text-2xl">Your account</h2>
      <p className="mt-1 text-sm text-ink-soft">
        {user.email} · joined {formatDate(user.joinedAt)}
      </p>
      <form
        className="mt-5 flex flex-wrap items-end gap-3"
        onSubmit={async (e) => {
          e.preventDefault()
          if (nameError || name.trim() === user.name) return
          try {
            await rename(name.trim())
            if (!SERVER_ENABLED) renameAuthor(user.id, name.trim())
            toast.success('Name updated')
          } catch (err) {
            toast.error('Couldn’t update your name', toFriendlyError(err) || undefined)
          }
        }}
      >
        <Field label="Name shown on reviews" error={name !== user.name ? nameError : ''} className="min-w-56 flex-1">
          {(p) => <input {...p} value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />}
        </Field>
        <Button type="submit" variant="secondary" disabled={Boolean(nameError) || name.trim() === user.name}>
          Save name
        </Button>
      </form>
      {SERVER_ENABLED && (
        <div className="mt-6 border-t border-line pt-5">
          <ChangePassword />
        </div>
      )}
      <div className="mt-6 flex flex-wrap gap-3 border-t border-line pt-5">
        <Button
          variant="secondary"
          onClick={() => {
            logout()
            toast.info('Signed out', SERVER_ENABLED ? 'Your journal is safe in your account.' : 'Your journal stays in this browser.')
            navigate('/')
          }}
        >
          Sign out
        </Button>
        <Button variant="ghost" onClick={() => setConfirmDelete(true)}>Delete account</Button>
      </div>
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={async () => {
          try {
            await deleteAccount()
            if (!SERVER_ENABLED) removeByUser(user.id)
            toast.info('Account deleted', SERVER_ENABLED ? 'Your journal and reviews were removed too.' : 'Your reviews were removed too.')
            navigate('/')
          } catch (err) {
            setConfirmDelete(false)
            toast.error('Couldn’t delete your account', toFriendlyError(err) || undefined)
          }
        }}
        title="Delete your account?"
        message={
          SERVER_ENABLED
            ? 'Your account, journal and reviews are removed from the DAISELLE server for good.'
            : 'Your account and the reviews you wrote are removed from this browser. Your shelves, quotes and goals stay until you clear them.'
        }
        confirmLabel="Delete account"
        tone="danger"
      />
    </section>
  )
}

function BackupSection() {
  const input = useRef(null)
  const [pending, setPending] = useState(null)
  const account = isSyncing()
  return (
    <section aria-labelledby="backup-title" className="rounded-card border border-line bg-surface p-6">
      <h2 id="backup-title" className="text-2xl">Keep a copy</h2>
      <p className="mt-1 text-sm text-ink-soft">
        {account
          ? 'Your journal is kept in your account. Download a copy for yourself, or add one from a backup file.'
          : 'Your journal lives in this browser. Download a backup file to keep it safe or move it to another browser.'}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button variant="secondary" onClick={downloadBackup}>Download backup</Button>
        <Button variant="ghost" onClick={() => input.current.click()}>{account ? 'Add from file' : 'Restore from file'}</Button>
        <input
          ref={input}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            setPending(e.target.files[0] || null)
            e.target.value = ''
          }}
        />
      </div>
      <ConfirmDialog
        open={Boolean(pending)}
        onClose={() => setPending(null)}
        onConfirm={async () => {
          try {
            const result = await restoreBackup(pending)
            if (result) toast.success('Added to your journal', `${formatNumber(result.added)} new, ${formatNumber(result.skipped)} already there`)
            else toast.success('Journal restored', pending.name)
          } catch (err) {
            toast.error('Couldn’t restore', err.isAxiosError ? toFriendlyError(err) : err.message)
          }
          setPending(null)
        }}
        title={account ? 'Add this backup to your journal?' : 'Replace your journal?'}
        message={
          account
            ? 'Books, quotes and goals from the file that aren’t in your journal yet will be added. Nothing already there changes.'
            : 'Your shelves, favorites, quotes, goals and reviews in this browser will be replaced by the ones in the file.'
        }
        confirmLabel={account ? 'Add to journal' : 'Replace journal'}
        tone={account ? undefined : 'danger'}
      />
    </section>
  )
}

/** Offers to add the journal kept in this browser before signing in. */
function StashOffer() {
  const stash = useLocalStash((s) => s.stash)
  const hidden = useLocalStash((s) => s.hidden)
  const [busy, setBusy] = useState(false)
  const size = stashSize(stash)
  if (!size || hidden) return null
  return (
    <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface/80 p-4">
      <p className="min-w-60 flex-1 text-sm text-ink-soft">
        This browser has a journal from before you signed in ({size === 1 ? '1 item' : `${formatNumber(size)} items`}). Add it to your
        account? Nothing in your account will be replaced.
      </p>
      <Button
        size="sm"
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          try {
            const r = await importStash()
            toast.success('Added to your journal', `${formatNumber(r.added)} new, ${formatNumber(r.skipped)} already there`)
          } catch (err) {
            toast.error('Couldn’t add it', toFriendlyError(err) || undefined)
            setBusy(false)
          }
        }}
      >
        {busy ? 'Adding…' : 'Add to my account'}
      </Button>
      <Button size="sm" variant="ghost" onClick={hideStashOffer} disabled={busy}>
        Not now
      </Button>
    </div>
  )
}

/** /journal */
export default function JournalPage() {
  useDocumentTitle('Reading Journal')
  const user = useAuthStore((s) => s.user)
  const saved = useShelfStore((s) => s.saved)
  const favorites = useShelfStore((s) => Object.keys(s.favorites).length)
  const quotes = useJournalStore((s) => s.quotes)
  const entries = useMemo(() => Object.values(saved), [saved])

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Reading Journal' }]}
        eyebrow={user ? `Hello, ${user.name}` : 'Your garden'}
        title="Reading Journal"
        intro="Your shelves, progress, saved lines and goals, all in one place."
        message={PAGE_MESSAGES.journal}
        flower="lavender"
      >
        {user && SERVER_ENABLED && <StashOffer />}
        {!user && (
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface/80 p-4">
            <p className="flex-1 text-sm text-ink-soft">Your journal works without an account. Sign in to write reviews under your name.</p>
            <Button to="/login?next=/journal" size="sm">Sign in</Button>
            <Button to="/register?next=/journal" size="sm" variant="secondary">Create account</Button>
          </div>
        )}
      </PageHeader>

      <div className="container-garden">
        <Stats entries={entries} quotes={quotes} favorites={favorites} />
      </div>

      <div className="container-garden grid gap-10 py-12 lg:grid-cols-[1fr_22rem]">
        <Shelves entries={entries} />
        <aside className="space-y-5">
          <GoalCard entries={entries} />
          <QuotesCard />
          {!entries.length && (
            <div className="flex items-center gap-3 rounded-card border border-dashed border-line-strong p-5 text-sm text-ink-soft">
              <Lavender size={40} aria-hidden="true" className="shrink-0" />
              Tap “Save to shelf” on any book page to start your journal.
            </div>
          )}
        </aside>
      </div>

      {user && <YourReviews />}

      <div className="container-garden grid items-start gap-5 pb-16 md:grid-cols-2">
        {user && <AccountSection user={user} />}
        <BackupSection />
      </div>
    </>
  )
}

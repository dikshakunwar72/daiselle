import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api, toFriendlyError } from './apiClient'
import { useShelfStore } from '@/store/shelfStore'
import { useJournalStore } from '@/store/journalStore'
import { toast } from '@/store/toastStore'

/*
 * Keeps the journal in step with the reader's account on the DAISELLE server.
 *
 * The shelf and journal stores stay the single source the pages read from.
 * While a reader is signed in, every change to them is sent to the server
 * (worked out by comparing the store before and after), and on sign-in the
 * stores are filled from the account.
 *
 * A journal kept in this browser before signing in is set aside, never
 * uploaded on its own: the Journal page offers to add it to the account.
 */

let active = false
let applying = false

/** True while the journal on screen is a signed-in reader's account journal. */
export const isSyncing = () => active

const EMPTY = { saved: {}, favorites: {}, quotes: [], goals: {} }

const isEmpty = (j) =>
  !Object.keys(j.saved || {}).length && !Object.keys(j.favorites || {}).length && !(j.quotes || []).length && !Object.keys(j.goals || {}).length

/** The browser's own journal, put aside while an account is signed in. */
export const useLocalStash = create(
  persist(
    (set) => ({
      stash: null,
      hidden: false, // "Not now": stop offering it; it still comes back on sign-out
      setStash: (stash) => set({ stash, hidden: false }),
    }),
    { name: 'daiselle-local-stash' },
  ),
)

export const stashSize = (s) =>
  s ? Object.keys(s.saved || {}).length + Object.keys(s.favorites || {}).length + (s.quotes || []).length + Object.keys(s.goals || {}).length : 0

function currentJournal() {
  const { saved, favorites } = useShelfStore.getState()
  const { quotes, goals } = useJournalStore.getState()
  return { saved, favorites, quotes, goals }
}

/** Replace the stores without sending anything back to the server. */
function apply(journal) {
  applying = true
  try {
    useShelfStore.getState().replaceAll({ saved: journal.saved || {}, favorites: journal.favorites || {} })
    useJournalStore.getState().replaceAll({ quotes: journal.quotes || [], goals: journal.goals || {} })
  } finally {
    applying = false
  }
}

export async function pullJournal() {
  const { data } = await api.get('/journal/')
  if (active) apply(data)
  return data
}

/** After signing in: set the browser's journal aside (when it's the first account here), then load the account's. */
export async function startSync({ fresh = false } = {}) {
  if (fresh) {
    const local = currentJournal()
    if (!isEmpty(local) && !useLocalStash.getState().stash) useLocalStash.getState().setStash({ ...local, stashedAt: new Date().toISOString() })
    apply(EMPTY)
  }
  active = true
  try {
    await pullJournal()
  } catch (err) {
    toast.error('Couldn’t load your journal', toFriendlyError(err) || undefined)
  }
}

/** After signing out: the account's journal leaves this device; the browser's own one comes back. */
export function stopSync() {
  active = false
  const { stash, setStash } = useLocalStash.getState()
  apply(stash || EMPTY)
  setStash(null)
}

/** Adds the set-aside browser journal to the account. Nothing in the account is overwritten. */
export async function importStash() {
  const { stash, setStash } = useLocalStash.getState()
  if (!stash) return null
  const { data } = await api.post('/journal/import/', stash)
  setStash(null)
  apply(data.journal)
  return data
}

/** Adds a backup file's journal to the account (same rules as above). */
export async function importJournal(journal) {
  const { data } = await api.post('/journal/import/', journal)
  apply(data.journal)
  return data
}

export const hideStashOffer = () => useLocalStash.setState({ hidden: true })

/* ----------------------------------------------------- sending changes */

// one request at a time per item, so quick changes arrive in order
const queues = new Map()
function send(key, request) {
  const run = (queues.get(key) || Promise.resolve()).then(request).catch((err) => {
    toast.error('Couldn’t save that to your account', toFriendlyError(err) || undefined)
    pullJournal().catch(() => {})
  })
  queues.set(key, run)
  run.finally(() => queues.get(key) === run && queues.delete(key))
}

const shelfBody = ({ title, authors, coverId, status, pageCount, currentPage, savedAt, startedAt, finishedAt }) => ({
  title,
  authors,
  coverId,
  status,
  pageCount,
  currentPage,
  savedAt,
  startedAt,
  finishedAt,
})
const favoriteBody = ({ title, authors, coverId, addedAt }) => ({ title, authors, coverId, addedAt })
const quoteBody = ({ id, text, bookTitle, author, bookId, page, note, createdAt }) => ({ id, text, bookTitle, author, bookId, page, note, createdAt })

function diffMap(before = {}, after = {}, path, body) {
  for (const [id, item] of Object.entries(after)) {
    if (before[id] !== item) send(`${path}${id}`, () => api.put(`${path}${id}/`, body(item)))
  }
  for (const id of Object.keys(before)) {
    if (!(id in after)) send(`${path}${id}`, () => api.delete(`${path}${id}/`))
  }
}

useShelfStore.subscribe((now, prev) => {
  if (!active || applying) return
  if (now.saved !== prev.saved) diffMap(prev.saved, now.saved, '/journal/shelf/', shelfBody)
  if (now.favorites !== prev.favorites) diffMap(prev.favorites, now.favorites, '/journal/favorites/', favoriteBody)
})

useJournalStore.subscribe((now, prev) => {
  if (!active || applying) return
  if (now.quotes !== prev.quotes) {
    const before = new Map(prev.quotes.map((q) => [q.id, q]))
    const after = new Map(now.quotes.map((q) => [q.id, q]))
    for (const [id, q] of after) {
      if (!before.has(id)) send(`q${id}`, () => api.post('/journal/quotes/', quoteBody(q)))
      else if (before.get(id) !== q) send(`q${id}`, () => api.patch(`/journal/quotes/${id}/`, quoteBody(q)))
    }
    for (const id of before.keys()) if (!after.has(id)) send(`q${id}`, () => api.delete(`/journal/quotes/${id}/`))
  }
  if (now.goals !== prev.goals) {
    for (const [year, books] of Object.entries(now.goals)) {
      if (prev.goals[year] !== books) send(`g${year}`, () => api.put(`/journal/goals/${year}/`, { books }))
    }
    for (const year of Object.keys(prev.goals)) if (!(year in now.goals)) send(`g${year}`, () => api.delete(`/journal/goals/${year}/`))
  }
})

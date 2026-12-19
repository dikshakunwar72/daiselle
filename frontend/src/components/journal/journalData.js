import { useShelfStore } from '@/store/shelfStore'
import { useJournalStore } from '@/store/journalStore'
import { useReviewStore } from '@/store/reviewStore'
import { importJournal, isSyncing } from '@/services/journalSync'

export const yearOf = (iso) => (iso ? new Date(iso).getFullYear() : null)

export const finishedIn = (entries, year) => entries.filter((e) => e.status === 'finished' && yearOf(e.finishedAt) === year)

/** Newest activity first. */
export const byRecent = (a, b) =>
  (b.finishedAt || b.startedAt || b.savedAt || '').localeCompare(a.finishedAt || a.startedAt || a.savedAt || '')

const BACKUP_KIND = 'daiselle-journal-backup'

/** Downloads the journal on screen as one JSON file (with this browser's reviews when there's no account server). */
export function downloadBackup() {
  const { saved, favorites } = useShelfStore.getState()
  const { quotes, goals } = useJournalStore.getState()
  const data = { kind: BACKUP_KIND, version: 1, exportedAt: new Date().toISOString(), saved, favorites, quotes, goals }
  if (!isSyncing()) data.reviews = useReviewStore.getState().reviews
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: `daiselle-journal-${new Date().toISOString().slice(0, 10)}.json` })
  a.click()
  URL.revokeObjectURL(url)
}

/**
 * Restores a backup file made by downloadBackup. In this browser it replaces
 * the journal; for a signed-in account it adds what's missing and keeps the
 * rest. Returns { added } for an account.
 */
export async function restoreBackup(file) {
  let data
  try {
    data = JSON.parse(await file.text())
  } catch {
    throw new Error('That file isn’t a DAISELLE backup.')
  }
  if (data?.kind !== BACKUP_KIND) throw new Error('That file isn’t a DAISELLE backup.')
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})
  if (isSyncing()) {
    const quotes = Array.isArray(data.quotes) ? data.quotes : []
    return importJournal({ saved: obj(data.saved), favorites: obj(data.favorites), quotes, goals: obj(data.goals) })
  }
  useShelfStore.getState().replaceAll({ saved: obj(data.saved), favorites: obj(data.favorites) })
  useJournalStore.getState().replaceAll({ quotes: Array.isArray(data.quotes) ? data.quotes : [], goals: obj(data.goals) })
  if (Array.isArray(data.reviews)) useReviewStore.setState({ reviews: data.reviews })
  return null
}

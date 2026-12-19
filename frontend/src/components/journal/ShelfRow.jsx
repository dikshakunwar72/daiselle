import { useState } from 'react'
import { Link } from 'react-router'
import BookCover from '@/components/books/BookCover'
import Button from '@/components/common/Button'
import { coverUrl } from '@/services/openLibrary'
import { STATUSES, useShelfStore } from '@/store/shelfStore'
import { toast } from '@/store/toastStore'
import { formatDate, formatNumber } from '@/utils/format'
import ProgressBar from './ProgressBar'

const small =
  'h-9 rounded-full border border-line-strong bg-surface px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-focus'

/** Page progress for a book being read. The page count comes from the reader. */
function ProgressEditor({ entry }) {
  const updateEntry = useShelfStore((s) => s.updateEntry)
  const setStatus = useShelfStore((s) => s.setStatus)
  const [page, setPage] = useState(String(entry.currentPage || ''))
  const [total, setTotal] = useState(String(entry.pageCount || ''))

  const save = (e) => {
    e.preventDefault()
    const t = Math.max(0, parseInt(total, 10) || 0) || null
    const p = Math.max(0, Math.min(parseInt(page, 10) || 0, t || Infinity))
    updateEntry(entry.id, { currentPage: p, pageCount: t })
    if (t && p >= t) {
      setStatus(entry, 'finished')
      toast.success('Finished! Moved to your Finished shelf', entry.title)
    } else toast.success('Progress saved', entry.title)
  }

  return (
    <form onSubmit={save} className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
      <label className="flex items-center gap-2">
        Page
        <input inputMode="numeric" value={page} onChange={(e) => setPage(e.target.value.replace(/\D/g, ''))} className={`${small} w-20`} />
      </label>
      <label className="flex items-center gap-2">
        of
        <input inputMode="numeric" value={total} onChange={(e) => setTotal(e.target.value.replace(/\D/g, ''))} placeholder="?" className={`${small} w-20`} />
      </label>
      <Button type="submit" size="sm" variant="soft">Save</Button>
    </form>
  )
}

export default function ShelfRow({ entry }) {
  const setStatus = useShelfStore((s) => s.setStatus)
  const updateEntry = useShelfStore((s) => s.updateEntry)
  const remove = useShelfStore((s) => s.remove)
  const pct = entry.pageCount ? Math.min(100, Math.round(((entry.currentPage || 0) / entry.pageCount) * 100)) : null

  return (
    <li className="flex gap-4 py-5">
      <Link to={`/books/${entry.id}`} className="w-16 shrink-0" tabIndex={-1} aria-hidden="true">
        <BookCover src={coverUrl({ coverId: entry.coverId }, 'M')} title={entry.title} compact className="rounded-lg" />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            <Link to={`/books/${entry.id}`} className="font-display text-xl font-semibold leading-tight text-heading hover:underline">
              {entry.title}
            </Link>
            <p className="text-sm text-ink-soft">{entry.authors[0] || 'Author not listed'}</p>
          </div>
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor={`status-${entry.id}`}>Shelf for {entry.title}</label>
            <select id={`status-${entry.id}`} value={entry.status} onChange={(e) => setStatus(entry, e.target.value)} className={small}>
              {STATUSES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                remove(entry.id)
                toast.info('Removed from your shelf', entry.title)
              }}
              aria-label={`Remove ${entry.title} from your shelf`}
              className="grid size-9 place-items-center rounded-full text-lg text-ink-faint transition hover:bg-primary-wash hover:text-heading"
            >
              ×
            </button>
          </div>
        </div>

        {entry.status === 'reading' && (
          <>
            <div className="mt-3 flex items-center gap-3">
              <ProgressBar value={entry.currentPage || 0} max={entry.pageCount || 0} label={`Progress in ${entry.title}`} className="max-w-xs flex-1" />
              <span className="text-xs text-ink-faint tabular-nums">
                {pct != null ? `${pct}% · page ${formatNumber(entry.currentPage || 0)} of ${formatNumber(entry.pageCount)}` : 'Add the page count to track progress'}
              </span>
            </div>
            <ProgressEditor key={`${entry.currentPage}-${entry.pageCount}`} entry={entry} />
          </>
        )}

        {entry.status === 'finished' && (
          <label className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
            Finished on
            <input
              type="date"
              value={entry.finishedAt ? entry.finishedAt.slice(0, 10) : ''}
              max={new Date().toISOString().slice(0, 10)}
              onChange={(e) => e.target.value && updateEntry(entry.id, { finishedAt: new Date(`${e.target.value}T12:00:00`).toISOString() })}
              className={small}
            />
          </label>
        )}

        {entry.status === 'want' && <p className="mt-2 text-xs text-ink-faint">Saved {formatDate(entry.savedAt)}</p>}
      </div>
    </li>
  )
}

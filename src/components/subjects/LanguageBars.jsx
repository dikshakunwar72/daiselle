import { languageName } from '@/utils/languages'
import { formatNumber } from '@/utils/format'

/** Horizontal bars: how many works in each language, largest first. Values are labelled directly. */
export default function LanguageBars({ languages, limit = 8 }) {
  const rows = [...languages].sort((a, b) => b.count - a.count).slice(0, limit)
  const max = rows[0]?.count || 1
  return (
    <ul className="space-y-3">
      {rows.map((l) => (
        <li key={l.code} className="grid grid-cols-[7.5rem_1fr_3.75rem] items-center gap-3 text-sm">
          <span className="truncate text-ink">{languageName(l.code)}</span>
          <span className="h-2.5 rounded-full bg-sunken" aria-hidden="true">
            <span className="block h-full rounded-full" style={{ width: `${Math.max(2, (l.count / max) * 100)}%`, background: 'var(--chart-bar)' }} />
          </span>
          <span className="text-right text-ink-soft tabular-nums">{formatNumber(l.count)}</span>
        </li>
      ))}
    </ul>
  )
}

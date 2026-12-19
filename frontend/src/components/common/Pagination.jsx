import { ChevronLeftIcon, ChevronRightIcon } from './Icons'
import { cx } from '@/utils/cx'

/** Page numbers with ellipses: 1 … 4 5 6 … 20 */
function pageList(page, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages = new Set([1, total, page - 1, page, page + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  const out = []
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push('…' + p)
    out.push(p)
  })
  return out
}

export default function Pagination({ page, totalPages, onPageChange, className }) {
  if (!totalPages || totalPages <= 1) return null
  const btn =
    'grid h-11 min-w-11 place-items-center rounded-full px-3 text-sm font-medium transition duration-200 disabled:pointer-events-none disabled:opacity-40'
  return (
    <nav aria-label="Pagination" className={cx('flex items-center justify-center', className)}>
      <ul className="flex flex-wrap items-center gap-1.5">
        <li>
          <button
            type="button"
            className={cx(btn, 'text-heading hover:bg-primary-wash')}
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            aria-label="Previous page"
          >
            <ChevronLeftIcon size={18} />
          </button>
        </li>
        {pageList(page, totalPages).map((p) =>
          typeof p === 'string' ? (
            <li key={p} className="px-1 text-ink-faint" aria-hidden="true">…</li>
          ) : (
            <li key={p}>
              <button
                type="button"
                className={cx(
                  btn,
                  p === page ? 'bg-primary text-primary-ink shadow-soft' : 'text-ink-soft hover:bg-primary-wash hover:text-heading',
                )}
                onClick={() => onPageChange(p)}
                aria-current={p === page ? 'page' : undefined}
                aria-label={`Page ${p}`}
              >
                {p}
              </button>
            </li>
          ),
        )}
        <li>
          <button
            type="button"
            className={cx(btn, 'text-heading hover:bg-primary-wash')}
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            aria-label="Next page"
          >
            <ChevronRightIcon size={18} />
          </button>
        </li>
      </ul>
    </nav>
  )
}

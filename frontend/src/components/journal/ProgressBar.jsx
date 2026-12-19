import { cx } from '@/utils/cx'

/** Thin labelled progress bar. `value` and `max` are counts. */
export default function ProgressBar({ value, max, label, className }) {
  const pct = max ? Math.min(100, Math.round((value / max) * 100)) : 0
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max || 0}
      aria-valuenow={Math.min(value, max || value)}
      className={cx('h-2 overflow-hidden rounded-full bg-sunken', className)}
    >
      <div className="h-full rounded-full bg-[var(--chart-bar)] transition-[width] duration-700 ease-petal" style={{ width: `${pct}%` }} />
    </div>
  )
}

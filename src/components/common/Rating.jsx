import { useId, useState } from 'react'
import { ExternalIcon } from './Icons'
import { NotAvailable } from './Chip'
import { formatDate, formatNumber } from '@/utils/format'
import { cx } from '@/utils/cx'

/*
 * DATA INTEGRITY: these components only render values passed to them from a
 * verified source. Missing data renders "Not available". They never
 * compute, estimate or merge ratings across sources.
 */

const STAR = 'M12 3.2l2.6 5.5 6 .7-4.4 4.1 1.2 5.9L12 16.5l-5.4 2.9 1.2-5.9L3.4 9.4l6-.7Z'

function StarRow({ size, filled }) {
  return (
    <span className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
          <path
            d={STAR}
            fill={filled ? 'var(--fl-sun-back)' : 'transparent'}
            stroke={filled ? 'var(--fl-daisy-dot)' : 'var(--line-strong)'}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  )
}

/**
 * Read-only stars with partial fill. `value` is on a 0–`max` scale.
 * Returns "Not available" when value is null/undefined.
 */
export function StarRating({ value, max = 5, size = 16, showValue = false, className }) {
  if (value == null || Number.isNaN(Number(value))) return <NotAvailable className={className} />
  const pct = Math.max(0, Math.min(1, value / max)) * 100
  return (
    <span className={cx('inline-flex items-center gap-2', className)}>
      <span className="relative inline-flex" role="img" aria-label={`Rated ${Number(value).toFixed(2).replace(/\.?0+$/, '')} out of ${max}`}>
        <StarRow size={size} />
        <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${pct}%` }}>
          <StarRow size={size} filled />
        </span>
      </span>
      {showValue && (
        <span className="text-sm font-semibold text-ink" aria-hidden="true">
          {Number(value).toFixed(2).replace(/0$/, '')}
        </span>
      )}
    </span>
  )
}

/** Interactive 1–5 star picker (radio group) for DAISELLE members' own ratings. */
export function StarInput({ value = 0, onChange, label = 'Your rating', size = 30, disabled = false }) {
  const name = useId()
  const [hover, setHover] = useState(0)
  const shown = hover || value
  const words = ['', 'Not for me', 'It was okay', 'Liked it', 'Really liked it', 'Loved it']
  return (
    <fieldset disabled={disabled} className="inline-flex flex-col gap-1.5">
      <legend className="mb-1.5 text-sm font-medium text-ink-soft">{label}</legend>
      <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="cursor-pointer rounded-md has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus" onMouseEnter={() => setHover(n)}>
            <input
              type="radio"
              name={name}
              value={n}
              checked={value === n}
              onChange={() => onChange?.(n)}
              className="sr-only"
            />
            <span className="sr-only">{`${n} star${n > 1 ? 's' : ''}: ${words[n]}`}</span>
            <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className="transition duration-200 ease-petal hover:scale-110">
              <path
                d={STAR}
                fill={n <= shown ? 'var(--fl-sun-back)' : 'transparent'}
                stroke={n <= shown ? 'var(--fl-daisy-dot)' : 'var(--line-strong)'}
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
            </svg>
          </label>
        ))}
        <span className="ml-2 min-w-28 text-sm text-ink-faint" aria-hidden="true">{words[shown]}</span>
      </div>
    </fieldset>
  )
}

/**
 * One external platform's rating, always with its source, scale, the real
 * number of ratings behind it and when it was checked.
 *
 * rating = { source, url, average, scale, ratingsCount, reviewsCount, verifiedAt }
 */
export function RatingSourceCard({ rating, className }) {
  const { source, url, average, scale = 5, ratingsCount, reviewsCount, verifiedAt } = rating
  const available = average != null
  return (
    <article className={cx('flex flex-col rounded-2xl border border-line bg-surface p-5', className)}>
      <header className="flex items-center justify-between gap-3">
        <h4 className="font-sans text-sm font-semibold tracking-wide text-ink-soft uppercase">{source}</h4>
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-heading hover:underline underline-offset-4"
          >
            {available ? 'Source' : 'Visit'} <ExternalIcon size={13} />
            <span className="sr-only">{`${source} (opens in a new tab)`}</span>
          </a>
        )}
      </header>
      {available ? (
        <>
          <p className="mt-3 font-display text-4xl font-semibold text-heading">
            {Number(average).toFixed(2).replace(/0$/, '')}
            <span className="ml-1 font-sans text-base font-normal text-ink-faint">/ {scale}</span>
          </p>
          <StarRating value={(average / scale) * 5} className="mt-1" />
          <p className="mt-3 text-sm text-ink-soft">
            {ratingsCount != null ? `from ${formatNumber(ratingsCount)} rating${ratingsCount === 1 ? '' : 's'}` : 'Rating count not available'}
            {reviewsCount != null && ` · ${formatNumber(reviewsCount)} written review${reviewsCount === 1 ? '' : 's'}`}
          </p>
        </>
      ) : (
        <div className="mt-3 flex flex-1 flex-col justify-center gap-2">
          <NotAvailable label="Data unavailable" className="self-start" />
          <p className="text-xs text-ink-faint">This platform does not offer permitted data access.</p>
        </div>
      )}
      {verifiedAt && available && (
        <p className="mt-auto pt-3 text-xs text-ink-faint">Checked {formatDate(verifiedAt)}</p>
      )}
    </article>
  )
}

/**
 * Real star distribution from a single source.
 * counts = { 5: n, 4: n, 3: n, 2: n, 1: n }
 */
export function RatingBreakdown({ counts, source, className }) {
  const total = counts ? Object.values(counts).reduce((a, b) => a + (b || 0), 0) : 0
  if (!counts || total === 0) {
    return (
      <div className={className}>
        <NotAvailable label="Rating distribution not available" />
      </div>
    )
  }
  return (
    <figure className={className}>
      <ul className="space-y-2">
        {[5, 4, 3, 2, 1].map((star) => {
          const n = counts[star] || 0
          const pct = (n / total) * 100
          return (
            <li key={star} className="grid grid-cols-[3.2rem_1fr_4.5rem] items-center gap-3 text-sm">
              <span className="text-ink-soft">{star} star{star > 1 ? 's' : ''}</span>
              <span className="h-2.5 overflow-hidden rounded-full bg-sunken" aria-hidden="true">
                <span
                  className="block h-full rounded-full bg-[var(--fl-sun-back)] transition-[width] duration-700 ease-petal"
                  style={{ width: `${pct}%` }}
                />
              </span>
              <span className="text-right text-ink-faint tabular-nums">
                {formatNumber(n)}
                <span className="sr-only">{` ratings (${pct.toFixed(0)}%)`}</span>
              </span>
            </li>
          )
        })}
      </ul>
      {source && (
        <figcaption className="mt-3 text-xs text-ink-faint">
          {`${formatNumber(total)} ratings · Source: ${source}`}
        </figcaption>
      )}
    </figure>
  )
}

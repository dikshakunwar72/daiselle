import { useState } from 'react'
import { formatCompact, formatNumber } from '@/utils/format'
import { cx } from '@/utils/cx'

const W = 720
const H = 210
const PAD = { top: 14, right: 8, bottom: 26, left: 40 }

/** Round a maximum up to a tidy axis value (1, 2 or 5 × 10ⁿ). */
function niceMax(v) {
  if (v <= 0) return 1
  const p = 10 ** Math.floor(Math.log10(v))
  return [1, 2, 5, 10].map((m) => m * p).find((m) => m >= v)
}

/**
 * Works first published each year, as one bar per year. Hover (or focus
 * the chart and use the arrow keys) to read a year; a table version is
 * available to screen readers.
 */
export default function PublishingChart({ history, from = 1900, label, className }) {
  const thisYear = new Date().getFullYear()
  const byYear = new Map(history.map((h) => [h.year, h.count]))
  const firstYear = Math.max(from, Math.min(...history.map((h) => h.year), thisYear))
  const years = Array.from({ length: thisYear - firstYear + 1 }, (_, i) => firstYear + i)
  const data = years.map((year) => ({ year, count: byYear.get(year) || 0 }))
  const max = niceMax(Math.max(...data.map((d) => d.count)))
  const [active, setActive] = useState(null)

  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const step = innerW / data.length
  const barW = Math.max(1, step - 2) // 2px gap between bars
  const y = (v) => PAD.top + innerH - (v / max) * innerH
  const ticks = [0, max / 2, max]
  const decade = data.length > 60 ? 20 : 10
  const hot = active != null ? data[active] : null

  return (
    <figure className={cx('relative', className)}>
      <div
        role="img"
        aria-label={`${label}: bar chart of works first published each year from ${firstYear} to ${thisYear}. Use the arrow keys to read each year.`}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault()
            const d = e.key === 'ArrowRight' ? 1 : -1
            setActive((i) => Math.min(data.length - 1, Math.max(0, (i ?? data.length) + d)))
          }
        }}
        onBlur={() => setActive(null)}
        className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
      >
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" onPointerLeave={() => setActive(null)}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="stroke-line" strokeWidth="1" />
              <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-ink-faint text-[11px] tabular-nums">
                {formatCompact(t)}
              </text>
            </g>
          ))}
          {data.map((d, i) => {
            const x = PAD.left + i * step + 1
            const h = Math.max(0, y(0) - y(d.count))
            const r = Math.min(2, barW / 2, h)
            return (
              <g key={d.year}>
                {h > 0 && (
                  <path
                    d={`M${x},${y(0)} V${y(0) - h + r} Q${x},${y(0) - h} ${x + r},${y(0) - h} H${x + barW - r} Q${x + barW},${y(0) - h} ${x + barW},${y(0) - h + r} V${y(0)} Z`}
                    style={{ fill: 'var(--chart-bar)', opacity: active == null || active === i ? 1 : 0.45 }}
                  />
                )}
                {d.year % decade === 0 && (
                  <text x={x + barW / 2} y={H - 8} textAnchor="middle" className="fill-ink-faint text-[11px] tabular-nums">
                    {d.year}
                  </text>
                )}
                {/* hit target: the whole column, wider than the bar */}
                <rect x={PAD.left + i * step} y={PAD.top} width={step} height={innerH} fill="transparent" onPointerEnter={() => setActive(i)} />
              </g>
            )
          })}
        </svg>
      </div>

      {hot && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm shadow-soft"
          style={{ left: `${((PAD.left + active * step + step / 2) / W) * 100}%` }}
          aria-live="polite"
        >
          <span className="font-semibold text-heading tabular-nums">{hot.year}</span>
          <span className="ml-2 text-ink-soft tabular-nums">
            {formatNumber(hot.count)} {hot.count === 1 ? 'work' : 'works'}
          </span>
        </div>
      )}

      <table className="sr-only">
        <caption>{label}</caption>
        <thead>
          <tr>
            <th scope="col">Year</th>
            <th scope="col">Works first published</th>
          </tr>
        </thead>
        <tbody>
          {data
            .filter((d) => d.count > 0)
            .map((d) => (
              <tr key={d.year}>
                <td>{d.year}</td>
                <td>{d.count}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </figure>
  )
}

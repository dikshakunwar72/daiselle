import { Daisy, Sunflower, Lavender, Lily, Tulip } from './Flowers'

/**
 * The DAISELLE emblem: an open book with the five guardian flowers
 * growing from its spine. Colours follow the active theme.
 */
export function LogoEmblem({ size = 44, className }) {
  const blooms = [
    { C: Lavender, cx: 12.5, cy: 19, s: 15 },
    { C: Tulip, cx: 22, cy: 13, s: 13 },
    { C: Sunflower, cx: 32, cy: 9.5, s: 15 },
    { C: Lily, cx: 42, cy: 13.5, s: 12.5 },
    { C: Daisy, cx: 51.5, cy: 20, s: 12 },
  ]
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden="true" focusable="false">
      {/* stems */}
      {blooms.map(({ cx, cy }) => (
        <path
          key={cx}
          d={`M32 32 Q${(32 + cx) / 2} ${cy + 10} ${cx} ${cy + 3}`}
          stroke="var(--fl-stem)"
          strokeWidth="1.1"
          fill="none"
          strokeLinecap="round"
        />
      ))}
      {/* open book */}
      <g stroke="var(--primary)" strokeWidth="1.7" strokeLinejoin="round" fill="var(--surface)">
        <path d="M32 55 C25 50 15 49 5.5 51 L5.5 28 C15 26 25 27 32 32 Z" />
        <path d="M32 55 C39 50 49 49 58.5 51 L58.5 28 C49 26 39 27 32 32 Z" />
      </g>
      <g stroke="var(--primary)" strokeWidth="0.9" strokeLinecap="round" opacity="0.45" fill="none">
        <path d="M10 36 C16 35 22 35.5 27.5 38" />
        <path d="M10 41 C16 40 22 40.5 27.5 43" />
        <path d="M54 36 C48 35 42 35.5 36.5 38" />
        <path d="M54 41 C48 40 42 40.5 36.5 43" />
      </g>
      <path d="M32 32 L32 55" stroke="var(--primary)" strokeWidth="1.5" />
      {/* the five flowers */}
      {blooms.map(({ C, cx, cy, s }) => (
        <C key={cx} size={s} x={cx - s / 2} y={cy - s / 2} />
      ))}
    </svg>
  )
}

/** Emblem + wordmark. `compact` hides the tagline; `emblemOnly` hides the text. */
export default function Logo({ size = 44, compact = false, emblemOnly = false, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoEmblem size={size} />
      {!emblemOnly && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[1.3rem] font-semibold tracking-[0.18em] text-heading sm:text-[1.6rem] sm:tracking-[0.22em]">
            DAISELLE
          </span>
          {!compact && (
            <span className="mt-1 font-display text-[0.8rem] italic tracking-wide text-ink-faint">
              where stories bloom
            </span>
          )}
        </span>
      )}
    </span>
  )
}

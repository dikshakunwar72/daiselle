import { Fragment, useEffect, useId, useState } from 'react'
import HeroBouquet from '@/components/botanical/HeroBouquet'
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/common/Icons'
import { todaysIndex } from '../homeData'
import { RING_BOOK, RING_READ, WORLD_WORDS } from './WorldWords'

/* The five flowers, as the little separators between ring words. */
const PETALS = ['var(--fl-sun-back)', 'var(--fl-lav-bud)', 'var(--fl-tulip-back)', 'var(--fl-leaf)', 'var(--fl-daisy-dot)']

/* Scripts that have no true italic: keep them upright. */
const UPRIGHT = new Set(['zh', 'ja', 'ko', 'ar', 'fa', 'ur', 'he', 'hi', 'mr', 'ne', 'bn', 'ta', 'pa', 'gu', 'th', 'am', 'ka', 'hy'])

function Arc({ d, words, size, className, offset = 0 }) {
  const id = useId()
  return (
    <>
      <path id={id} d={d} fill="none" />
      <text fontSize={size} className={`font-literary ${className}`} fill="currentColor" textAnchor="middle" letterSpacing="0.03em">
        <textPath href={`#${id}`} startOffset="50%">
          {words.map(([word, lang], i) => (
            <Fragment key={lang}>
              {i > 0 && (
                <tspan fill={PETALS[(i + offset) % PETALS.length]} fontSize={size * 0.62}>
                  {'\u00a0\u00a0✿\u00a0\u00a0'}
                </tspan>
              )}
              <tspan lang={lang}>{word}</tspan>
            </Fragment>
          ))}
        </textPath>
      </text>
    </>
  )
}

/* A seal-style ring: the top arc reads along the outside, the bottom arc along
   the inside, so both halves read left to right and upright. */
function Ring({ r, words, size, className }) {
  const rb = r + size * 0.68
  return (
    <g>
      <Arc d={`M ${300 - r} 300 A ${r} ${r} 0 0 1 ${300 + r} 300`} words={words.top} size={size} className={className} />
      <Arc d={`M ${300 - rb} 300 A ${rb} ${rb} 0 0 0 ${300 + rb} 300`} words={words.bottom} size={size} className={className} offset={2} />
      {[300 - r - size * 0.34, 300 + r + size * 0.34].map((x) => (
        <text key={x} x={x} y={300 + size * 0.25} fontSize={size * 0.8} textAnchor="middle" fill="var(--fl-sun-back)" aria-hidden="true">
          ❀
        </text>
      ))}
    </g>
  )
}

/** "Book" and "read" in many languages, circling the bouquet. */
export function WordWreath() {
  return (
    <div className="relative mx-auto w-full max-w-92 sm:max-w-108 lg:max-w-120 xl:max-w-132">
      <svg
        viewBox="0 0 600 600"
        className="w-full overflow-visible"
        role="img"
        aria-label="The words book and read in many languages, in a ring around the flowers"
      >
        <Ring r={266} size={24} words={RING_BOOK} className="text-ink-soft" />
        <circle cx="300" cy="300" r="250" fill="none" stroke="var(--line-strong)" strokeWidth="1.5" strokeDasharray="0.5 9" strokeLinecap="round" />
        <Ring r={222} size={20} words={RING_READ} className="text-primary" />
      </svg>
      <div className="absolute top-1/2 left-1/2 w-[54%] -translate-x-1/2 -translate-y-1/2">
        <HeroBouquet className="w-full drop-shadow-sm" />
      </div>
    </div>
  )
}

function useReducedMotion() {
  const [reduce, setReduce] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduce(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduce
}

const ctrl =
  'grid size-9 place-items-center rounded-full border border-line text-ink-soft transition hover:border-line-strong hover:bg-surface hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

/** One line of book love at a time, with its meaning; turns every few seconds. */
export function FeaturedLine() {
  const total = WORLD_WORDS.length
  const [index, setIndex] = useState(() => todaysIndex(total))
  const [hovered, setHovered] = useState(false)
  const [stopped, setStopped] = useState(false)
  const reduce = useReducedMotion()
  const playing = !stopped && !reduce

  useEffect(() => {
    if (!playing || hovered) return
    const t = setInterval(() => setIndex((v) => (v + 1) % total), 6000)
    return () => clearInterval(t)
  }, [playing, hovered, total])

  const step = (d) => {
    setStopped(true)
    setIndex((v) => (v + d + total) % total)
  }
  const w = WORLD_WORDS[index]

  return (
    <div
      role="group"
      aria-label="Lines about books in many languages"
      className="mx-auto mt-4 w-full max-w-md text-center"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <div aria-live={stopped ? 'polite' : 'off'} className="flex min-h-34 flex-col items-center justify-center">
        <p
          key={index}
          lang={w.lang}
          dir={w.dir}
          className={`animate-[fade-in_0.7s_ease] font-literary text-[1.6rem] leading-snug text-heading sm:text-[1.85rem] ${UPRIGHT.has(w.lang) ? '' : 'italic'}`}
        >
          {w.text}
        </p>
        <p key={`m${index}`} className="mt-2 animate-[fade-in_0.9s_ease] text-[0.95rem] text-ink-soft">
          {w.meaning} <span lang={w.lang} className="text-ink-faint">({w.language})</span>
        </p>
      </div>
      <div className="mt-3 flex items-center justify-center gap-3">
        <button type="button" className={ctrl} onClick={() => step(-1)} aria-label="Previous line">
          <ChevronLeftIcon size={16} />
        </button>
        <span className="min-w-18 text-xs text-ink-faint tabular-nums">
          {index + 1} of {total}
        </span>
        <button type="button" className={ctrl} onClick={() => step(1)} aria-label="Next line">
          <ChevronRightIcon size={16} />
        </button>
        {!reduce && (
          <button
            type="button"
            className={ctrl}
            onClick={() => setStopped((s) => !s)}
            aria-label={stopped ? 'Play lines' : 'Pause lines'}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
              {stopped ? <path d="M4 2.5v9l7.5-4.5z" /> : <path d="M3.5 2.5h2.5v9H3.5zM8 2.5h2.5v9H8z" />}
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}

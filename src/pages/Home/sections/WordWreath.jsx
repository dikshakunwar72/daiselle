import { useEffect, useId, useRef, useState } from 'react'
import HeroBouquet from '@/components/botanical/HeroBouquet'
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/common/Icons'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { todaysIndex } from '../homeData'
import { RING_BOOK, RING_READ, WORLD_WORDS } from './WorldWords'

/* The five flowers, as the little separators between ring words. */
const PETALS = ['var(--fl-sun-back)', 'var(--fl-lav-bud)', 'var(--fl-tulip-back)', 'var(--fl-leaf)', 'var(--fl-daisy-dot)']

/* Scripts that have no true italic: keep them upright. */
const UPRIGHT = new Set(['zh', 'ja', 'ko', 'ar', 'fa', 'ur', 'he', 'hi', 'mr', 'ne', 'bn', 'ta', 'pa', 'gu', 'th', 'am', 'ka', 'hy', 'kn', 'te', 'ml', 'sa'])

const TAU = Math.PI * 2
const C = 300 // centre of the 600×600 wreath

/*
 * Two rings orbit the bouquet in opposite directions: `turn` is seconds per
 * full turn, `dir` 1 = clockwise. A word on the top half rides the top arc
 * (reading along the outside); on the bottom half it rides the bottom arc
 * (reading along the inside), so every word stays upright. Words fade out at
 * the ends of each arc and back in at the start of the next.
 */
const RINGS = [
  { key: 'book', words: [...RING_BOOK.top, ...RING_BOOK.bottom], r: 266, size: 24, tone: 'text-ink-soft', turn: 80, dir: 1, intro: 0.9, depth: 'depth-1' },
  { key: 'read', words: [...RING_READ.top, ...RING_READ.bottom], r: 222, size: 20, tone: 'text-primary', turn: 70, dir: -1, intro: 1.3, depth: 'depth-2' },
]

const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))
const mod = (a, n) => ((a % n) + n) % n

const nameCache = new Map()
function languageName(lang) {
  if (!nameCache.has(lang)) {
    let name = lang
    try {
      name = new Intl.DisplayNames([lang], { type: 'language' }).of(lang) || lang
    } catch {
      /* keep the code */
    }
    nameCache.set(lang, name.charAt(0).toLocaleUpperCase(lang) + name.slice(1))
  }
  return nameCache.get(lang)
}

/** A tiny five-petal flower, drawn around the origin. */
function SepFlower({ color }) {
  return (
    <>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy="-3.3" rx="2" ry="3.3" transform={`rotate(${a})`} fill={color} />
      ))}
      <circle r="1.6" fill="var(--fl-daisy-heart)" />
    </>
  )
}

/** "Book" and "read" in many languages, orbiting the bouquet. */
export function WordWreath() {
  const uid = `wr${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const reduce = useReducedMotion()
  const wrapRef = useRef(null)
  const measureRef = useRef(null)
  const words = useRef(RINGS.map(() => [])) // [{ text, path, side }]
  const seps = useRef(RINGS.map(() => []))
  const motion = useRef(RINGS.map(() => ({ phase: 0, speed: 1, target: 1 })))
  const [tip, setTip] = useState(null)

  const pathId = (ri, side) => `${uid}-${ri}-${side}`

  useEffect(() => {
    let layout = null
    let raf = 0
    let alive = true
    let visible = true
    const start = performance.now()
    let last = start

    const measure = () => {
      const m = measureRef.current
      layout = RINGS.map((ring) => {
        m.setAttribute('font-size', ring.size)
        const widths = ring.words.map(([w]) => {
          m.textContent = w
          return m.getComputedTextLength()
        })
        const rm = ring.r + ring.size * 0.34
        const span = widths.map((w) => (w + ring.size * 0.4) / rm)
        const gap = (TAU - span.reduce((a, b) => a + b, 0)) / ring.words.length
        let acc = 0
        const centers = span.map((a) => {
          const c = acc + a / 2
          acc += a + gap
          return c
        })
        /* reduced motion: words rest still, as a seal (top words on the top arc,
           bottom words on the bottom arc, both centred) */
        const fixed = []
        const fixedSeps = []
        const half = ring.words.length / 2
        for (const [from, to, mid, sign] of [[0, half, Math.PI / 2, 1], [half, ring.words.length, Math.PI * 1.5, -1]]) {
          const g = (ring.size * 1.3) / rm
          const group = span.slice(from, to)
          const total = group.reduce((a, b) => a + b, 0) + g * (group.length - 1)
          let p = 0
          group.forEach((a, j) => {
            fixed[from + j] = mid + sign * (p + a / 2 - total / 2)
            fixedSeps[from + j] = j < group.length - 1 ? mid + sign * (p + a + g / 2 - total / 2) : null
            p += a + g
          })
        }
        return {
          widths,
          centers: reduce ? fixed : centers,
          seps: reduce ? fixedSeps : span.map((a, i) => centers[i] + a / 2 + gap / 2),
          rm,
          rb: ring.r + ring.size * 0.68,
        }
      })
      m.textContent = ''
    }

    const place = (t) => {
      RINGS.forEach((ring, ri) => {
        const L = layout[ri]
        const { phase } = motion.current[ri]
        L.centers.forEach((c, i) => {
          const el = words.current[ri][i]
          if (!el) return
          const theta = mod(c + phase, TAU) // clockwise from 9 o'clock
          const top = theta < Math.PI
          const radius = top ? ring.r : L.rb
          const along = top ? theta * radius : (TAU - theta) * radius
          const side = top ? 'top' : 'bottom'
          if (el.side !== side) {
            el.path.setAttribute('href', `#${pathId(ri, side)}`)
            el.side = side
          }
          el.path.setAttribute('startOffset', along.toFixed(2))
          /* fully shown only within ~50° of the top or bottom, so no word ever
             lies on its side; it fades out towards the ends of each arc */
          const edge = top ? Math.min(theta, Math.PI - theta) : Math.min(theta - Math.PI, TAU - theta)
          const fade = smooth((edge - L.widths[i] / 2 / radius - 0.3) / 0.35)
          const intro = reduce ? 1 : smooth((t - ring.intro - i * 0.09) / 0.6)
          const o = fade * intro
          el.text.setAttribute('opacity', o.toFixed(3))
          el.text.style.pointerEvents = o > 0.5 ? 'auto' : 'none'
        })
        L.seps.forEach((s, i) => {
          const g = seps.current[ri][i]
          if (!g) return
          if (s === null) {
            g.setAttribute('opacity', '0')
            return
          }
          const theta = mod(s + phase, TAU)
          const x = C - L.rm * Math.cos(theta)
          const y = C - L.rm * Math.sin(theta)
          const edge = Math.min(mod(theta, Math.PI), Math.PI - mod(theta, Math.PI)) * L.rm
          const fade = 0.35 + 0.65 * smooth((edge / L.rm - 0.25) / 0.5)
          const intro = reduce ? 1 : smooth((t - ring.intro - i * 0.09 - 0.05) / 0.6)
          const spin = reduce ? i * 36 : t * 24 * ring.dir + i * 36
          const pulse = reduce ? 1 : 1 + 0.12 * Math.sin((t / 5) * TAU + i)
          const scale = (ring.size / 22) * pulse
          g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${spin.toFixed(1)}) scale(${scale.toFixed(3)})`)
          g.setAttribute('opacity', (fade * intro * (0.7 + 0.3 * pulse)).toFixed(3))
        })
      })
    }

    const frame = (now) => {
      if (!alive) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (visible && layout) {
        RINGS.forEach((ring, ri) => {
          const m = motion.current[ri]
          m.speed += (m.target - m.speed) * Math.min(1, dt * 5)
          m.phase += ((ring.dir * TAU) / ring.turn) * dt * m.speed
        })
        place((now - start) / 1000)
      }
      raf = requestAnimationFrame(frame)
    }

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
    })
    io.observe(wrapRef.current)

    document.fonts.ready.then(() => {
      if (!alive) return
      measure()
      if (reduce) place(0)
      else raf = requestAnimationFrame(frame)
    })
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [reduce]) // eslint-disable-line react-hooks/exhaustive-deps

  const enter = (ri, i, lang) => (e) => {
    const ring = RINGS[ri]
    const el = e.currentTarget
    el.classList.add('ring-word-hot')
    el.setAttribute('font-size', ring.size * 1.12)
    motion.current[ri].target = 0
    const box = wrapRef.current.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    setTip({ label: languageName(lang), lang, x: r.left + r.width / 2 - box.left, y: r.top - box.top })
  }
  const leave = (ri) => (e) => {
    const el = e.currentTarget
    el.classList.remove('ring-word-hot')
    el.setAttribute('font-size', RINGS[ri].size)
    motion.current[ri].target = 1
    setTip(null)
  }

  return (
    <div ref={wrapRef} className="relative mx-auto w-full max-w-92 sm:max-w-108 lg:max-w-120 xl:max-w-132">
      <svg
        viewBox="0 0 600 600"
        className="w-full overflow-visible"
        role="img"
        aria-label="The words book and read in many languages, orbiting the flowers"
      >
        <defs>
          <filter id={`${uid}-glow`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
        </defs>
        <text ref={measureRef} className="font-literary" letterSpacing="0.03em" visibility="hidden" />

        {/* the dotted line between the rings, with a soft light travelling round it */}
        <circle
          cx={C}
          cy={C}
          r="250"
          fill="none"
          stroke="var(--line-strong)"
          strokeWidth="1.5"
          strokeDasharray="0.5 9"
          strokeLinecap="round"
          className="animate-shimmer-soft"
        />
        <circle
          cx={C}
          cy={C}
          r="250"
          fill="none"
          stroke="var(--fl-sun-back)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="80 1491"
          opacity="0.5"
          filter={`url(#${uid}-glow)`}
          className="animate-ring-glow motion-reduce:hidden"
          style={{ transformOrigin: '300px 300px', rotate: '-90deg' }}
        />

        {RINGS.map((ring, ri) => {
          const rb = ring.r + ring.size * 0.68
          return (
            <g key={ring.key} className={ring.depth}>
              <path id={pathId(ri, 'top')} d={`M ${C - ring.r} ${C} A ${ring.r} ${ring.r} 0 0 1 ${C + ring.r} ${C}`} fill="none" />
              <path id={pathId(ri, 'bottom')} d={`M ${C - rb} ${C} A ${rb} ${rb} 0 0 0 ${C + rb} ${C}`} fill="none" />
              {ring.words.map(([word, lang], i) => (
                <text
                  key={lang}
                  ref={(node) => {
                    words.current[ri][i] = node ? { text: node, path: node.firstChild, side: 'top' } : null
                  }}
                  fontSize={ring.size}
                  className={`ring-word font-literary ${ring.tone}`}
                  fill="currentColor"
                  textAnchor="middle"
                  letterSpacing="0.03em"
                  opacity="0"
                  style={UPRIGHT.has(lang) ? { fontStyle: 'normal' } : undefined}
                  onPointerEnter={enter(ri, i, lang)}
                  onPointerLeave={leave(ri)}
                >
                  <textPath href={`#${pathId(ri, 'top')}`} startOffset="0">
                    <tspan lang={lang}>{word}</tspan>
                  </textPath>
                </text>
              ))}
              {ring.words.map(([, lang], i) => (
                <g
                  key={`s-${lang}`}
                  ref={(node) => {
                    seps.current[ri][i] = node
                  }}
                  opacity="0"
                >
                  <SepFlower color={PETALS[(i + ri * 2) % PETALS.length]} />
                </g>
              ))}
            </g>
          )
        })}
      </svg>

      <div className="pointer-events-none absolute top-1/2 left-1/2 w-[54%] -translate-x-1/2 -translate-y-1/2">
        <div className="animate-grow-in">
          <HeroBouquet className="w-full drop-shadow-sm" />
        </div>
      </div>

      {tip && (
        <div
          lang={tip.lang}
          aria-hidden="true"
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full animate-[fade-in_0.25s_ease] rounded-full border border-line bg-surface px-3 py-1 text-xs whitespace-nowrap text-ink shadow-soft"
          style={{ left: tip.x, top: tip.y - 6 }}
        >
          {tip.label}
        </div>
      )}
    </div>
  )
}

const ctrl =
  'grid size-9 place-items-center rounded-full border border-line text-ink-soft transition hover:border-line-strong hover:bg-surface hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

/** One line of book love at a time, with its meaning; turns every few seconds. */
export function FeaturedLine() {
  const total = WORLD_WORDS.length
  const [index, setIndex] = useState(() => todaysIndex(total))
  const [first, setFirst] = useState(true)
  const [hovered, setHovered] = useState(false)
  const [stopped, setStopped] = useState(false)
  const reduce = useReducedMotion()
  const playing = !stopped && !reduce

  useEffect(() => {
    if (!playing || hovered) return
    const t = setInterval(() => {
      setFirst(false)
      setIndex((v) => (v + 1) % total)
    }, 6000)
    return () => clearInterval(t)
  }, [playing, hovered, total])

  const step = (d) => {
    setFirst(false)
    setStopped(true)
    setIndex((v) => (v + d + total) % total)
  }
  const w = WORLD_WORDS[index]
  /* on page load the line waits for the rings to be written in */
  const delay = (extra) => ({ animationDelay: reduce ? '0s' : `${(first ? 2.2 : 0) + extra}s` })

  return (
    <div
      role="group"
      aria-label="Lines about books in many languages"
      className="depth-2 mx-auto mt-4 w-full max-w-md text-center"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <div aria-live={stopped ? 'polite' : 'off'} className="flex min-h-34 flex-col items-center justify-center">
        <div className="animate-float">
          <div className="featured-line">
            <p
              key={index}
              lang={w.lang}
              dir={w.dir}
              style={delay(0)}
              className={`animate-rise-in font-literary text-[1.6rem] leading-snug text-heading sm:text-[1.85rem] ${UPRIGHT.has(w.lang) ? 'not-italic' : 'italic'}`}
            >
              {w.text}
            </p>
            <p key={`m${index}`} style={delay(0.25)} className="mt-2 animate-rise-in text-[0.95rem] text-ink-soft">
              {w.meaning} <span lang={w.lang} className="text-ink-faint">({w.language})</span>
            </p>
          </div>
        </div>
      </div>
      <div className="mt-3 flex animate-rise-in items-center justify-center gap-3" style={{ animationDelay: reduce ? '0s' : '2.7s' }}>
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

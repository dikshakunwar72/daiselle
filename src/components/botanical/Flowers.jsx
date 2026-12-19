import { useId } from 'react'

/**
 * DAISELLE's five guardian flowers, hand-drawn as SVG.
 * Every colour is a CSS variable, so each flower re-tints itself in dark mode.
 *
 * Shared props:
 *  - size: number | string (width/height). Default 48.
 *  - title: pass a label only when the flower carries meaning; otherwise it is decorative (aria-hidden).
 *  - className, style, and x/y (when nested inside another <svg>).
 */
function FlowerSvg({ viewBox, size = 48, title, className, style, x, y, children }) {
  const decorative = !title
  return (
    <svg
      viewBox={viewBox}
      width={size}
      height={size}
      x={x}
      y={y}
      className={className}
      style={style}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      focusable="false"
      overflow="visible"
    >
      {title && <title>{title}</title>}
      {children}
    </svg>
  )
}

/** A pointed petal pointing straight up from the origin. */
const petalPath = (len, w) =>
  `M0 0 C${w} ${-len * 0.25} ${w * 0.72} ${-len * 0.8} 0 ${-len} C${-w * 0.72} ${-len * 0.8} ${-w} ${-len * 0.25} 0 0Z`

/* ----------------------------------------------------------------- Daisy */

export function Daisy(props) {
  const petals = Array.from({ length: 16 }, (_, i) => i * 22.5)
  const dots = Array.from({ length: 14 }, (_, i) => {
    const r = 8 * Math.sqrt((i + 0.5) / 14)
    const a = i * 2.399963
    return [r * Math.cos(a), r * Math.sin(a)]
  })
  return (
    <FlowerSvg viewBox="-50 -50 100 100" {...props}>
      {petals.map((a) => (
        <ellipse
          key={a}
          cx="0"
          cy="-27"
          rx="6.4"
          ry="18.5"
          transform={`rotate(${a})`}
          fill="var(--fl-daisy-petal)"
          stroke="var(--fl-line)"
          strokeWidth="0.9"
          strokeOpacity="0.55"
        />
      ))}
      <circle r="12.5" fill="var(--fl-daisy-heart)" />
      {dots.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="1.1" fill="var(--fl-daisy-dot)" />
      ))}
    </FlowerSvg>
  )
}

/* ------------------------------------------------------------- Sunflower */

export function Sunflower(props) {
  const back = Array.from({ length: 16 }, (_, i) => i * 22.5)
  const front = back.map((a) => a + 11.25)
  const seeds = Array.from({ length: 70 }, (_, i) => {
    const r = 15 * Math.sqrt((i + 0.5) / 70)
    const a = i * 2.399963
    return [r * Math.cos(a), r * Math.sin(a)]
  })
  return (
    <FlowerSvg viewBox="-50 -50 100 100" {...props}>
      {back.map((a) => (
        <path key={`b${a}`} d={petalPath(47, 9)} transform={`rotate(${a})`} fill="var(--fl-sun-back)" />
      ))}
      {front.map((a) => (
        <path
          key={`f${a}`}
          d={petalPath(41, 8.5)}
          transform={`rotate(${a})`}
          fill="var(--fl-sun-petal)"
          stroke="var(--fl-sun-back)"
          strokeWidth="0.7"
        />
      ))}
      <circle r="17.5" fill="var(--fl-sun-heart)" />
      {seeds.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="0.95" fill="var(--fl-sun-seed)" />
      ))}
    </FlowerSvg>
  )
}

/* -------------------------------------------------------------- Lavender */

function LavenderSprig({ x, lean = 0, height = 76, buds = 11 }) {
  const top = 96 - height
  const budEls = Array.from({ length: buds }, (_, i) => {
    const t = i / (buds - 1) // 0 bottom → 1 top
    const y = 96 - height * 0.62 + -t * height * 0.36 + 0
    const bx = x + lean * (1 - (y - top) / height)
    const side = i % 2 === 0 ? -1 : 1
    const scale = 1 - t * 0.45
    return (
      <ellipse
        key={i}
        cx={bx + side * 2.6 * scale}
        cy={y}
        rx={2.9 * scale}
        ry={4.6 * scale}
        transform={`rotate(${side * 24} ${bx + side * 2.6 * scale} ${y})`}
        fill={i % 3 === 0 ? 'var(--fl-lav-bud-2)' : 'var(--fl-lav-bud)'}
      />
    )
  })
  return (
    <g>
      <path
        d={`M${x} 96 Q${x + lean * 0.2} ${96 - height * 0.5} ${x + lean} ${top}`}
        stroke="var(--fl-stem)"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
      />
      {budEls}
      <circle cx={x + lean} cy={top + 1} r="1.6" fill="var(--fl-lav-bud-2)" />
    </g>
  )
}

export function Lavender(props) {
  return (
    <FlowerSvg viewBox="0 0 100 100" {...props}>
      <LavenderSprig x={40} lean={-8} height={70} buds={10} />
      <LavenderSprig x={60} lean={9} height={66} buds={9} />
      <LavenderSprig x={50} lean={1} height={84} buds={12} />
      <path
        d="M50 96 C44 88 40 84 34 82 C40 80 46 84 50 90"
        fill="var(--fl-leaf)"
      />
    </FlowerSvg>
  )
}

/* ------------------------------------------------------------------ Lily */

export function Lily(props) {
  const id = useId().replace(/:/g, '')
  const back = [0, 120, 240]
  const front = [60, 180, 300]
  const stamens = [30, 90, 150, 210, 270, 330]
  return (
    <FlowerSvg viewBox="-50 -50 100 100" {...props}>
      <defs>
        <radialGradient id={`lily-${id}`} cx="0" cy="0" r="46" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--fl-lily-blush)" />
          <stop offset="0.45" stopColor="var(--fl-lily-petal)" />
          <stop offset="1" stopColor="var(--fl-lily-petal)" />
        </radialGradient>
      </defs>
      {back.map((a) => (
        <path
          key={`b${a}`}
          d={petalPath(46, 15)}
          transform={`rotate(${a})`}
          fill={`url(#lily-${id})`}
          stroke="var(--fl-line)"
          strokeWidth="0.9"
          strokeOpacity="0.5"
        />
      ))}
      {front.map((a) => (
        <g key={`f${a}`} transform={`rotate(${a})`}>
          <path
            d={petalPath(43, 13)}
            fill={`url(#lily-${id})`}
            stroke="var(--fl-line)"
            strokeWidth="0.9"
            strokeOpacity="0.55"
          />
          <path d="M0 -6 L0 -36" stroke="var(--fl-lily-blush)" strokeWidth="1.1" strokeLinecap="round" />
        </g>
      ))}
      {stamens.map((a) => (
        <g key={`s${a}`} transform={`rotate(${a})`}>
          <path d="M0 0 Q2 -10 0 -19" stroke="var(--fl-stem)" strokeWidth="0.9" fill="none" />
          <ellipse cx="0" cy="-20" rx="1.6" ry="3" fill="var(--fl-lily-stamen)" />
        </g>
      ))}
      <circle r="3" fill="var(--fl-stem)" />
    </FlowerSvg>
  )
}

/* ----------------------------------------------------------------- Tulip */

export function Tulip(props) {
  return (
    <FlowerSvg viewBox="0 0 100 100" {...props}>
      <path d="M50 57 C50 72 51 85 50 98" stroke="var(--fl-stem)" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M50 96 C36 88 29 74 33 60 C42 68 48 80 50 96Z" fill="var(--fl-leaf)" />
      <path d="M50.5 94 C61 86 67 76 66 66 C59 72 53 82 50.5 94Z" fill="var(--fl-stem)" opacity="0.8" />
      {/* back petal */}
      <path d="M50 13 C62 17 69 33 65 51 L35 51 C31 33 38 17 50 13Z" fill="var(--fl-tulip-back)" />
      {/* side petals */}
      <path d="M50 59 C38 59 30 51 31 37 C32 29 34 21 37.5 15 C45 22 52 35 50 59Z" fill="var(--fl-tulip-petal)" />
      <path d="M50 59 C62 59 70 51 69 37 C68 29 66 21 62.5 15 C55 22 48 35 50 59Z" fill="var(--fl-tulip-petal)" />
      {/* front petal */}
      <path d="M50 59 C41 53 39 37 50 19 C61 37 59 53 50 59Z" fill="var(--fl-tulip-light)" />
      <path d="M50 55 C47 46 47 34 50 25" stroke="var(--fl-tulip-back)" strokeWidth="0.9" fill="none" opacity="0.7" />
    </FlowerSvg>
  )
}

/** The five flowers with their names, for galleries, legends and loops. */
export const FLOWERS = [
  { key: 'daisy', name: 'Daisy', Component: Daisy, meaning: 'Innocence & new beginnings', accent: 'butter' },
  { key: 'sunflower', name: 'Sunflower', Component: Sunflower, meaning: 'Warmth & devotion', accent: 'sunflower' },
  { key: 'lavender', name: 'Lavender', Component: Lavender, meaning: 'Calm & quiet wisdom', accent: 'lavender' },
  { key: 'lily', name: 'Lily', Component: Lily, meaning: 'Purity & renewal', accent: 'peach' },
  { key: 'tulip', name: 'Tulip', Component: Tulip, meaning: 'Deep, honest love', accent: 'tulip' },
]

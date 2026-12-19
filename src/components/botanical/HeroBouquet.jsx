import { Daisy, Lavender, Lily, Sunflower, Tulip } from './Flowers'

/** A small leaf shape, pointing right from the origin. */
const Leaf = ({ x, y, rotate = 0, scale = 1, fill = 'var(--fl-leaf)' }) => (
  <path
    d="M0 0 C8 -9 24 -10 34 0 C24 10 8 9 0 0Z"
    transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}
    fill={fill}
  />
)

const BookSpine = ({ x, y, w, h, fill, band = 'rgb(0 0 0 / 0.1)' }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="6" fill={fill} />
    <rect x={x + 22} y={y} width="7" height={h} fill={band} />
    <rect x={x + w - 34} y={y} width="7" height={h} fill={band} />
    <rect x={x + w / 2 - 46} y={y + h / 2 - 3} width="92" height="6" rx="3" fill="var(--surface)" opacity="0.75" />
  </g>
)

/**
 * The homepage hero illustration: an open book on a small stack, with
 * DAISELLE's five flowers growing out of its pages. Every colour follows the theme.
 */
export default function HeroBouquet({ className }) {
  return (
    <svg viewBox="0 0 580 520" className={className} role="img" aria-labelledby="hero-art-title">
      <title id="hero-art-title">
        An open book on a stack of books, with a sunflower, a tulip, lavender, a lily and daisies growing from its pages
      </title>

      {/* soft sun & moon behind the bouquet */}
      <circle cx="300" cy="230" r="205" fill="var(--butter)" opacity="0.45" />
      <circle cx="430" cy="120" r="70" fill="var(--lavender)" opacity="0.45" />
      <circle cx="140" cy="150" r="46" fill="var(--tulip)" opacity="0.35" />

      {/* sparkles */}
      {[
        [96, 92, 1],
        [500, 250, 0.8],
        [470, 40, 0.7],
        [60, 300, 0.6],
      ].map(([x, y, s]) => (
        <path
          key={`${x}${y}`}
          d="M0 -10 L2.5 -2.5 L10 0 L2.5 2.5 L0 10 L-2.5 2.5 L-10 0 L-2.5 -2.5Z"
          transform={`translate(${x} ${y}) scale(${s})`}
          fill="var(--plum)"
          opacity="0.8"
        />
      ))}

      {/* shadow + stack of books */}
      <ellipse cx="295" cy="492" rx="200" ry="14" fill="rgb(var(--shadow-color) / 0.16)" />
      <BookSpine x={150} y={436} w={300} h={48} fill="var(--sage)" />
      <BookSpine x={128} y={396} w={330} h={42} fill="var(--lavender)" />
      <BookSpine x={160} y={362} w={280} h={36} fill="var(--peach)" />

      {/* stems behind the open book */}
      <g stroke="var(--fl-stem)" strokeWidth="4" fill="none" strokeLinecap="round">
        <path d="M292 352 C290 290 300 240 300 196" />
        <path d="M304 352 C320 300 360 270 392 250" />
        <path d="M312 352 C350 330 400 322 436 312" />
        <path d="M282 352 C270 320 258 300 252 288" />
      </g>
      <Leaf x={296} y={268} rotate={-28} />
      <Leaf x={300} y={300} rotate={200} scale={0.9} />
      <Leaf x={350} y={286} rotate={-40} scale={0.8} />
      <Leaf x={404} y={322} rotate={10} scale={0.7} fill="var(--fl-stem)" />

      {/* flowers with their own stems, tucked into the book */}
      <Lavender x={92} y={196} size={136} />
      <Tulip x={150} y={202} size={124} />

      {/* the open book */}
      <g stroke="var(--line-strong)" strokeWidth="2" strokeLinejoin="round">
        <path d="M290 366 C255 346 200 342 136 350 L146 318 C205 309 258 316 290 336 Z" fill="var(--surface)" />
        <path d="M290 366 C325 346 380 342 444 350 L434 318 C375 309 322 316 290 336 Z" fill="var(--surface)" />
      </g>
      <g stroke="var(--line-strong)" strokeWidth="1.3" strokeLinecap="round" opacity="0.7" fill="none">
        <path d="M166 330 C205 325 245 328 274 342" />
        <path d="M160 340 C200 335 242 338 272 352" />
        <path d="M414 330 C375 325 335 328 306 342" />
        <path d="M420 340 C380 335 338 338 308 352" />
      </g>
      <path d="M290 336 L290 366" stroke="var(--primary)" strokeWidth="2" />
      {/* ribbon bookmark */}
      <path d="M318 360 L318 404 L326 396 L334 404 L334 356" fill="var(--tulip)" />

      {/* flower heads */}
      <g className="animate-sway-slow" style={{ transformOrigin: '300px 200px' }}>
        <Sunflower x={222} y={70} size={156} />
      </g>
      <g className="animate-sway" style={{ transformOrigin: '392px 250px', animationDelay: '-2s' }}>
        <Lily x={340} y={190} size={110} />
      </g>
      <g className="animate-sway" style={{ transformOrigin: '436px 312px', animationDelay: '-4s' }}>
        <Daisy x={404} y={278} size={68} />
      </g>
      <Daisy x={226} y={262} size={50} />
    </svg>
  )
}

/** A few petals drifting down across a section. Purely decorative. */
export function DriftingPetals({ count = 7 }) {
  const colors = ['var(--tulip)', 'var(--lavender)', 'var(--butter)', 'var(--fl-daisy-petal)', 'var(--peach)']
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 20 12"
          className="absolute top-0 w-4 animate-drift motion-reduce:hidden"
          style={{
            left: `${(i * 37 + 8) % 92}%`,
            animationDelay: `${i * -2.1}s`,
            animationDuration: `${12 + (i % 4) * 3}s`,
          }}
        >
          <ellipse cx="10" cy="6" rx="9" ry="4.5" fill={colors[i % colors.length]} stroke="var(--fl-line)" strokeOpacity="0.25" />
        </svg>
      ))}
    </div>
  )
}

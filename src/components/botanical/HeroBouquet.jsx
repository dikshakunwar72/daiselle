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
    <svg viewBox="60 70 460 440" className={className} role="img" aria-labelledby="hero-art-title">
      <title id="hero-art-title">
        An open book on a stack of books, with a sunflower, a tulip, lavender, a lily and daisies growing from its pages
      </title>

      {/* one soft sun behind the bouquet, with a delicate dotted ring */}
      <circle cx="290" cy="290" r="178" fill="var(--butter)" className="opacity-40 dark:opacity-[0.12]" />
      <circle cx="290" cy="290" r="206" fill="none" stroke="var(--line-strong)" strokeWidth="1.5" strokeDasharray="1 9" strokeLinecap="round" />

      {/* two quiet sparkles */}
      {[
        [118, 168, 0.75],
        [470, 196, 0.6],
      ].map(([x, y, s]) => (
        <path
          key={`${x}${y}`}
          d="M0 -10 L2.5 -2.5 L10 0 L2.5 2.5 L0 10 L-2.5 2.5 L-10 0 L-2.5 -2.5Z"
          transform={`translate(${x} ${y}) scale(${s})`}
          fill="var(--plum)"
          opacity="0.7"
        />
      ))}

      {/* shadow + stack of books */}
      <ellipse cx="295" cy="492" rx="200" ry="14" fill="rgb(var(--shadow-color) / 0.16)" />
      <BookSpine x={150} y={436} w={300} h={48} fill="var(--sage)" />
      <BookSpine x={128} y={396} w={330} h={42} fill="var(--lavender)" />
      <BookSpine x={160} y={362} w={280} h={36} fill="var(--peach)" />

      {/* stems behind the open book */}
      <g stroke="var(--fl-stem)" strokeWidth="3" fill="none" strokeLinecap="round">
        <path d="M292 352 C290 300 294 260 294 226" />
        <path d="M302 352 C318 318 344 290 374 268" />
        <path d="M310 352 C344 340 392 334 424 322" />
        <path d="M284 352 C272 330 258 314 246 302" />
      </g>
      <Leaf x={293} y={292} rotate={-32} scale={0.85} />
      <Leaf x={340} y={300} rotate={-42} scale={0.65} fill="var(--fl-stem)" />

      {/* flowers with their own stems, tucked into the book */}
      <Lavender x={118} y={238} size={108} />
      <Tulip x={168} y={246} size={98} />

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

      {/* flower heads: similar sizes, a gentle arc */}
      <g className="animate-sway-slow" style={{ transformOrigin: '294px 300px' }}>
        <Sunflower x={242} y={144} size={104} />
      </g>
      <g className="animate-sway" style={{ transformOrigin: '374px 320px', animationDelay: '-2s' }}>
        <Lily x={338} y={218} size={78} />
      </g>
      <g className="animate-sway" style={{ transformOrigin: '426px 340px', animationDelay: '-4s' }}>
        <Daisy x={402} y={296} size={50} />
      </g>
      <Daisy x={226} y={282} size={38} />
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

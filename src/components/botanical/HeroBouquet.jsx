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

/** Opens a flower on page load, one after another by `order`. */
const Bloom = ({ order, origin, children }) => (
  <g className="animate-bloom" style={{ transformOrigin: origin, animationDelay: `${0.5 + order * 0.28}s`, animationDuration: '1.2s' }}>
    {children}
  </g>
)

/**
 * The homepage hero illustration: an open book on a small stack, with
 * DAISELLE's five flowers growing out of its pages. Every colour follows the theme.
 */
export default function HeroBouquet({ className }) {
  return (
    <svg viewBox="112 112 356 344" className={className} role="img" aria-labelledby="hero-art-title">
      <title id="hero-art-title">
        An open book on a stack of books, with a sunflower, a tulip, lavender, a lily and daisies growing from its pages
      </title>

      {/* one soft circle behind the bouquet */}
      <circle cx="290" cy="290" r="150" fill="var(--butter)" className="opacity-40 dark:opacity-[0.1]" />

      {/* shadow + two slim books */}
      <ellipse cx="290" cy="436" rx="150" ry="9" fill="rgb(var(--shadow-color) / 0.14)" />
      <BookSpine x={172} y={398} w={236} h={32} fill="var(--sage)" />
      <BookSpine x={186} y={368} w={210} h={30} fill="var(--lavender)" />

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
      <Bloom order={0} origin="172px 346px">
        <g className="animate-sway-slow" style={{ transformOrigin: '172px 346px', animationDelay: '-3s' }}>
          <Lavender x={118} y={238} size={108} />
        </g>
      </Bloom>
      <Bloom order={1} origin="217px 344px">
        <g className="animate-sway" style={{ transformOrigin: '217px 344px', animationDelay: '-1s' }}>
          <Tulip x={168} y={246} size={98} />
        </g>
      </Bloom>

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

      {/* flower heads: they bloom open one by one, then sway in a light breeze */}
      <Bloom order={2} origin="245px 301px">
        <g className="animate-sway" style={{ transformOrigin: '245px 320px', animationDelay: '-5s' }}>
          <Daisy x={226} y={282} size={38} />
        </g>
      </Bloom>
      <Bloom order={3} origin="294px 196px">
        <g className="animate-sway-slow" style={{ transformOrigin: '294px 300px' }}>
          {/* the sunflower head slowly turns a little, as if following the sun */}
          <g className="animate-turn-soft" style={{ transformOrigin: '294px 196px', animationDelay: '-2s' }}>
            <Sunflower x={242} y={144} size={104} />
          </g>
        </g>
      </Bloom>
      <Bloom order={4} origin="377px 257px">
        <g className="animate-sway" style={{ transformOrigin: '374px 320px', animationDelay: '-2s' }}>
          <Lily x={338} y={218} size={78} />
        </g>
      </Bloom>
      <Bloom order={5} origin="427px 321px">
        <g className="animate-sway" style={{ transformOrigin: '426px 340px', animationDelay: '-4s' }}>
          <Daisy x={402} y={296} size={50} />
        </g>
      </Bloom>
    </svg>
  )
}

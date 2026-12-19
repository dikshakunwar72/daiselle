import { useState } from 'react'

/* Petal shapes, each in a 20×20 box. */
const SHAPES = [
  (fill, stroke) => <ellipse cx="10" cy="10" rx="8" ry="4.6" fill={fill} stroke={stroke} />,
  (fill, stroke) => <path d="M10 1.5C15 6 15 14 10 18.5C5 14 5 6 10 1.5Z" fill={fill} stroke={stroke} />,
  (fill, stroke) => <ellipse cx="10" cy="10" rx="3.4" ry="7.5" fill={fill} stroke={stroke} />,
  (fill, stroke) => (
    <path d="M10 17.5C3.5 13 2.5 6.5 6 3.5C8 2 9.5 3 10 5C10.5 3 12 2 14 3.5C17.5 6.5 16.5 13 10 17.5Z" fill={fill} stroke={stroke} />
  ),
]

/* Sunflower, tulip, lavender and daisy. Daisy white gets a faint outline so it shows on cream. */
const COLORS = [
  { fill: 'var(--fl-sun-petal)' },
  { fill: 'var(--fl-tulip-petal)' },
  { fill: 'var(--fl-lav-bud)' },
  { fill: 'var(--fl-daisy-petal)', stroke: 'rgb(138 143 124 / 0.35)' },
]

const rand = (min, max) => min + Math.random() * (max - min)

function makePetals(count) {
  return Array.from({ length: count }, (_, i) => {
    const fall = rand(15, 26)
    return {
      id: i,
      shape: i % SHAPES.length,
      color: COLORS[(i * 3 + Math.floor(i / 4)) % COLORS.length],
      size: rand(9, 18),
      style: {
        left: `${rand(0, 98)}%`,
        '--fall': `${fall}s`,
        '--delay': `${-rand(0, fall)}s`,
        '--drift': `${rand(-50, 50)}px`,
        '--o': rand(0.55, 0.85).toFixed(2),
        '--sway': `${rand(4, 7)}s`,
        '--amp': `${rand(14, 30)}px`,
        '--tumble': `${rand(5, 8)}s`,
      },
    }
  })
}

/**
 * Soft petals falling across every page. Pure CSS motion, behind the content,
 * never clickable. Not rendered at all for reduced motion.
 */
export default function PetalFall({ reduce }) {
  const [petals] = useState(() => makePetals(window.innerWidth < 640 ? 6 : 13))
  if (reduce) return null
  return (
    <div className="petal-fall" aria-hidden="true">
      {petals.map((p) => (
        <div key={p.id} className="petal" style={p.style}>
          <div className="petal-sway">
            <svg viewBox="0 0 20 20" width={p.size} height={p.size} className="petal-tumble" overflow="visible">
              {SHAPES[p.shape](p.color.fill, p.color.stroke)}
            </svg>
          </div>
        </div>
      ))}
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/common/Icons'
import { cx } from '@/utils/cx'

/**
 * Horizontal, scroll-snapping row with previous/next buttons.
 * Works with touch swipe, trackpads and the keyboard (the row is focusable).
 */
export default function BookCarousel({ label, children, itemClassName = 'w-36 sm:w-40 lg:w-44', className }) {
  const rowRef = useRef(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  const update = () => {
    const el = rowRef.current
    if (!el) return
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 })
  }

  useEffect(() => {
    update()
    const el = rowRef.current
    const ro = new ResizeObserver(update)
    if (el) ro.observe(el)
    return () => ro.disconnect()
  }, [children])

  const scrollBy = (dir) => {
    const el = rowRef.current
    el?.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' })
  }

  const btn =
    'absolute top-[38%] z-10 hidden size-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface text-heading shadow-lift transition hover:scale-105 disabled:pointer-events-none disabled:opacity-0 md:grid'

  return (
    <div className={cx('relative', className)}>
      <button type="button" className={cx(btn, '-left-4')} onClick={() => scrollBy(-1)} disabled={edges.start} aria-label={`Scroll ${label} back`}>
        <ChevronLeftIcon />
      </button>
      <ul
        ref={rowRef}
        onScroll={update}
        tabIndex={0}
        aria-label={label}
        className="-mx-[clamp(1rem,4vw,2.5rem)] flex snap-x snap-mandatory scroll-px-[clamp(1rem,4vw,2.5rem)] gap-5 overflow-x-auto px-[clamp(1rem,4vw,2.5rem)] pt-2 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {(Array.isArray(children) ? children : [children]).flat().map((child, i) => (
          <li key={child?.key ?? i} className={cx('shrink-0 snap-start', itemClassName)}>
            {child}
          </li>
        ))}
      </ul>
      <button type="button" className={cx(btn, '-right-4')} onClick={() => scrollBy(1)} disabled={edges.end} aria-label={`Scroll ${label} forward`}>
        <ChevronRightIcon />
      </button>
    </div>
  )
}

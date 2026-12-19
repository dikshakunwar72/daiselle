import { useRef, useState } from 'react'
import BookCard from '@/components/books/BookCard'
import SourceNote from '@/components/common/SourceNote'
import { BookGridSkeleton } from '@/components/common/States'
import { FLOWERS } from '@/components/botanical/Flowers'
import { useAsync } from '@/hooks/useAsync'
import { getWorksByKeys } from '@/services/openLibrary'
import { WORLD_REGIONS } from '../homeData'
import { HomeSection, Feed } from './shared'
import { cx } from '@/utils/cx'

/* 3. Popular around the world: accessible tabs (arrow keys move between regions). */
export default function WorldSection() {
  return (
    <HomeSection
      id="world"
      eyebrow="Popular around the world"
      title="A passport stamped in stories"
      intro="Celebrated books from literary traditions across the globe, shown in their original titles."
      viewAllTo="/world-map"
      viewAllLabel="Open the world map"
      tone="sage"
    >
      {(inView) => <WorldTabs enabled={inView} />}
    </HomeSection>
  )
}

function WorldTabs({ enabled }) {
  const [active, setActive] = useState(0)
  const tabRefs = useRef([])
  const region = WORLD_REGIONS[active]
  const Flower = (FLOWERS.find((f) => f.key === region.flower) || FLOWERS[0]).Component

  const result = useAsync((signal) => getWorksByKeys(region.works, { signal }), [region.key], { enabled })

  const onKeyDown = (e) => {
    const last = WORLD_REGIONS.length - 1
    let next = null
    if (e.key === 'ArrowRight') next = active === last ? 0 : active + 1
    if (e.key === 'ArrowLeft') next = active === 0 ? last : active - 1
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = last
    if (next !== null) {
      e.preventDefault()
      setActive(next)
      tabRefs.current[next]?.focus()
    }
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label="Literary regions"
        onKeyDown={onKeyDown}
        className="-mx-[clamp(1rem,4vw,2.5rem)] flex gap-2 overflow-x-auto px-[clamp(1rem,4vw,2.5rem)] pb-2 [scrollbar-width:none]"
      >
        {WORLD_REGIONS.map((r, i) => (
          <button
            key={r.key}
            ref={(el) => (tabRefs.current[i] = el)}
            role="tab"
            id={`tab-${r.key}`}
            aria-selected={i === active}
            aria-controls={`panel-${r.key}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={cx(
              'h-11 shrink-0 rounded-full px-5 text-sm font-medium whitespace-nowrap transition duration-300',
              i === active ? 'bg-primary text-primary-ink shadow-soft' : 'border border-line-strong bg-surface text-ink-soft hover:text-heading',
            )}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${region.key}`} aria-labelledby={`tab-${region.key}`} tabIndex={0} className="mt-8">
        <div className="mb-8 flex items-center gap-3">
          <Flower size={30} />
          <p className="font-literary text-xl text-ink-soft">{region.intro}</p>
        </div>
        <Feed result={result} skeleton={<BookGridSkeleton count={6} />}>
          {(books) => (
            <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
              {books.map((b) => (
                <li key={b.id}><BookCard book={b} /></li>
              ))}
            </ul>
          )}
        </Feed>
        <SourceNote source="Open Library" url="https://openlibrary.org" note="selection by DAISELLE's editors; titles, covers and ratings from Open Library" />
      </div>
    </div>
  )
}

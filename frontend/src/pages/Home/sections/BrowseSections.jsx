import { Link } from 'react-router'
import { FLOWERS } from '@/components/botanical/Flowers'
import { ArrowRightIcon, GlobeIcon } from '@/components/common/Icons'
import { GENRE_TILES, LANGUAGES } from '../homeData'
import { HomeSection } from './shared'
import { cx } from '@/utils/cx'

const flowerOf = (key) => (FLOWERS.find((f) => f.key === key) || FLOWERS[0]).Component

/* 4. Discover by genre: a bento mosaic. */
export function GenreSection() {
  return (
    <HomeSection
      id="genres"
      eyebrow="Discover by genre"
      title="Every season of the garden"
      intro="Every shelf is a different season of the same garden."
      viewAllTo="/genres"
      viewAllLabel="All genres & subgenres"
    >
      <ul className="grid auto-rows-[10.5rem] grid-cols-2 gap-4 md:grid-cols-4">
        {GENRE_TILES.map((g) => {
          const Flower = flowerOf(g.flower)
          const big = g.span?.includes('row-span-2')
          return (
            <li key={g.label} className={cx(g.span)}>
              <Link
                to={g.to}
                className="group relative flex h-full flex-col justify-between overflow-hidden rounded-card border border-line p-5 transition duration-500 ease-petal hover:-translate-y-1 hover:shadow-lift"
                style={{ background: `color-mix(in oklab, var(--${g.tone}) 42%, var(--surface))` }}
              >
                <Flower
                  size={big ? 280 : 104}
                  className={cx(
                    'pointer-events-none absolute transition duration-700 ease-petal group-hover:rotate-6 group-hover:scale-110',
                    big ? '-right-6 -bottom-8' : '-right-5 -bottom-6 opacity-80',
                  )}
                />
                <h3 className={cx('relative max-w-[70%] leading-tight text-ink', big ? 'text-4xl md:text-5xl' : 'text-2xl')}>
                  {g.label}
                </h3>
                <p className={cx('relative max-w-[75%] font-literary text-ink-soft', big ? 'text-xl' : 'text-[0.95rem] leading-snug')}>
                  {g.line}
                </p>
              </Link>
            </li>
          )
        })}
      </ul>
    </HomeSection>
  )
}

/* 5. Explore by country & language. */
export function LanguageSection() {
  return (
    <HomeSection
      id="languages"
      eyebrow="Explore by country & language"
      title="Read beyond your own horizon"
      intro="Every country keeps a library of its own dreams."
      tone="wash"
    >
      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <ul className="flex flex-wrap gap-2.5" aria-label="Browse by language">
            {LANGUAGES.map((l) => (
              <li key={l.code}>
                <Link
                  to={`/discover?language=${l.code}`}
                  lang={l.code === 'eng' ? 'en' : undefined}
                  className="inline-flex h-12 items-center rounded-full border border-line-strong bg-surface px-5 text-[1.02rem] text-ink transition duration-300 hover:-translate-y-0.5 hover:border-primary hover:text-heading hover:shadow-soft"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-ink-faint">
            Language filters show books with editions in that language, as catalogued by Open Library.
          </p>
        </div>
        <Link
          to="/world-map"
          className="group relative flex min-h-56 flex-col justify-between overflow-hidden rounded-card bg-heading p-7 text-bg shadow-lift"
        >
          <svg viewBox="0 0 200 200" className="pointer-events-none absolute -right-10 -bottom-10 size-64 opacity-25" aria-hidden="true">
            <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <ellipse cx="100" cy="100" rx="40" ry="90" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M10 100h180M22 55h156M22 145h156" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <GlobeIcon size={34} />
          <div className="relative">
            <h3 className="text-3xl text-bg">The literary world map</h3>
            <p className="mt-2 max-w-xs text-bg/80">Wander country by country and find the stories each place tells.</p>
            <span className="mt-4 inline-flex items-center gap-1.5 font-semibold">
              Open the map <ArrowRightIcon size={16} className="transition group-hover:translate-x-1" />
            </span>
          </div>
        </Link>
      </div>
    </HomeSection>
  )
}

import { useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import worldTopo from 'world-atlas/countries-110m.json'
import BookCard from '@/components/books/BookCard'
import Chip from '@/components/common/Chip'
import PageHeader from '@/components/common/PageHeader'
import SectionHeading from '@/components/common/SectionHeading'
import SourceNote from '@/components/common/SourceNote'
import { SearchIcon } from '@/components/common/Icons'
import { BookGridSkeleton, ErrorState, Skeleton } from '@/components/common/States'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { countBooksInLanguage, getWorksByKeys } from '@/services/openLibrary'
import { useInView } from '@/hooks/useInView'
import { WIKIDATA_SOURCE, getCountryBooks } from '@/services/wikidata'
import snapshot from '@/data/worldBooksByCountry.json'
import { LANGUAGES } from '@/pages/Home/homeData'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import { formatDate, formatNumber } from '@/utils/format'
import { cx } from '@/utils/cx'

const W = 960
const H = 500

/* Five steps of one green, more books = stronger. Ranges grow ×5, because a few countries hold most books. */
const BINS = [
  { min: 1, max: 9, fill: 'var(--map-1)' },
  { min: 10, max: 49, fill: 'var(--map-2)' },
  { min: 50, max: 199, fill: 'var(--map-3)' },
  { min: 200, max: 999, fill: 'var(--map-4)' },
  { min: 1000, max: Infinity, fill: 'var(--map-5)' },
]
const fillFor = (n) => (n ? BINS.find((b) => n >= b.min && n <= b.max).fill : 'var(--map-none)')

const byIso = new Map(snapshot.countries.map((c) => [c.iso, c]))

function useWorld() {
  return useMemo(() => {
    const projection = geoNaturalEarth1().fitExtent(
      [
        [4, 4],
        [W - 4, H - 4],
      ],
      { type: 'Sphere' },
    )
    const path = geoPath(projection)
    const countries = feature(worldTopo, worldTopo.objects.countries).features
      .filter((f) => f.properties.name !== 'Antarctica')
      .map((f) => {
        const data = byIso.get(f.id)
        return { iso: f.id, name: data?.name || f.properties.name, books: data?.books || 0, d: path(f) }
      })
    return { countries, sphere: path({ type: 'Sphere' }), graticule: path(geoGraticule10()) }
  }, [])
}

/* ------------------------------------------------------------------ map */

function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-soft">
      <span className="text-ink-faint">Books with an Open Library record</span>
      {BINS.map((b) => (
        <span key={b.min} className="inline-flex items-center gap-1.5 tabular-nums">
          <span className="size-3 rounded-sm ring-1 ring-line" style={{ background: b.fill }} aria-hidden="true" />
          {b.max === Infinity ? `${formatNumber(b.min)}+` : `${b.min}–${b.max}`}
        </span>
      ))}
      <span className="inline-flex items-center gap-1.5">
        <span className="size-3 rounded-sm ring-1 ring-line" style={{ background: 'var(--map-none)' }} aria-hidden="true" />
        None listed
      </span>
    </div>
  )
}

function WorldMap({ selected, onSelect }) {
  const { countries, sphere, graticule } = useWorld()
  const [hover, setHover] = useState(null)
  const wrap = useRef(null)

  const move = (e, c) => {
    const box = wrap.current.getBoundingClientRect()
    setHover({ ...c, x: e.clientX - box.left, y: e.clientY - box.top, w: box.width })
  }

  return (
    <div ref={wrap} className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" onPointerLeave={() => setHover(null)} aria-hidden="true">
        <path d={sphere} className="fill-surface stroke-line" strokeWidth="1" />
        <path d={graticule} fill="none" className="stroke-line" strokeWidth="0.5" />
        {countries.map((c) => (
          <path
            key={c.iso || c.name}
            d={c.d}
            style={{ fill: fillFor(c.books) }}
            className={cx(
              'cursor-pointer stroke-bg transition-[opacity] duration-200',
              hover && hover.iso !== c.iso && 'opacity-80',
            )}
            strokeWidth="0.6"
            onPointerMove={(e) => move(e, c)}
            onClick={() => c.iso && onSelect(c.iso, c.name)}
          />
        ))}
        {/* selected country drawn last, so its outline sits on top */}
        {countries
          .filter((c) => c.iso === selected)
          .map((c) => (
            <path key="selected" d={c.d} fill="none" className="pointer-events-none stroke-heading" strokeWidth="1.6" />
          ))}
      </svg>

      {hover && (
        <div
          className="pointer-events-none absolute z-10 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm whitespace-nowrap shadow-soft"
          style={{
            left: Math.min(hover.x + 14, hover.w - 200),
            top: hover.y + 14,
          }}
        >
          <span className="font-semibold text-heading">{hover.name}</span>
          <span className="ml-2 text-ink-soft tabular-nums">
            {hover.books ? `${formatNumber(hover.books)} ${hover.books === 1 ? 'book' : 'books'}` : 'None listed'}
          </span>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------- country panel */

function CountryBooks({ country }) {
  const result = useAsync(
    async (signal) => {
      const found = await getCountryBooks(country.iso, { limit: 18, signal })
      const books = await getWorksByKeys(
        found.map((b) => b.olid),
        { signal },
      )
      return { found, books: books.slice(0, 12) }
    },
    [country.iso],
  )

  return (
    <section aria-labelledby="country-title" aria-live="polite" className="rounded-card border border-line bg-surface p-5 md:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Books from</p>
          <h2 id="country-title" className="mt-2 text-4xl md:text-5xl">
            {country.name}
          </h2>
        </div>
        <p className="text-sm text-ink-soft">
          {country.books ? `${formatNumber(country.books)} ${country.books === 1 ? 'book' : 'books'} listed on Wikidata` : 'No books listed on Wikidata yet'}
        </p>
      </div>
      <div className="mt-8">
        {result.status === 'error' ? (
          <ErrorState message={result.error} onRetry={result.retry} className="!py-6" />
        ) : result.status !== 'success' ? (
          <BookGridSkeleton count={6} />
        ) : result.data.books.length === 0 ? (
          <p className="text-ink-soft">Wikidata doesn’t list any books from {country.name} that we can match to Open Library yet.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-6">
            {result.data.books.map((b) => (
              <li key={b.id}>
                <BookCard book={b} />
              </li>
            ))}
          </ul>
        )}
      </div>
      <SourceNote
        source={WIKIDATA_SOURCE.name}
        url={WIKIDATA_SOURCE.url}
        note="country of origin; best known first (by number of Wikipedia articles); covers from Open Library"
        className="mt-8"
      />
    </section>
  )
}

function CountryList({ selected, onSelect }) {
  const [filter, setFilter] = useState('')
  const rows = snapshot.countries.filter((c) => c.name.toLowerCase().includes(filter.trim().toLowerCase()))
  return (
    <div>
      <label className="relative block max-w-sm">
        <span className="sr-only">Filter countries</span>
        <SearchIcon size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-faint" />
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter countries"
          className="h-11 w-full rounded-full border border-line-strong bg-surface pr-4 pl-10 text-sm text-ink placeholder:text-ink-faint focus-visible:outline-2 focus-visible:outline-focus"
        />
      </label>
      <ul className="mt-5 grid max-h-[26rem] grid-cols-1 gap-1 overflow-y-auto pr-2 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((c) => (
          <li key={c.iso}>
            <button
              type="button"
              aria-pressed={selected === c.iso}
              onClick={() => onSelect(c.iso)}
              className={cx(
                'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition focus-visible:outline-2 focus-visible:outline-focus',
                selected === c.iso ? 'bg-primary-wash font-semibold text-heading' : 'text-ink hover:bg-primary-wash/60',
              )}
            >
              <span className="size-3 shrink-0 rounded-sm ring-1 ring-line" style={{ background: fillFor(c.books) }} aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{c.name}</span>
              <span className="text-ink-faint tabular-nums">{formatNumber(c.books)}</span>
            </button>
          </li>
        ))}
        {!rows.length && <li className="px-3 py-2 text-sm text-ink-faint">No country by that name has books listed.</li>}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------ languages */

function LanguageTile({ lang, visible }) {
  const count = useAsync(
    (signal) => {
      const ask = () => countBooksInLanguage(lang.code, { signal })
      return ask().catch((err) => (signal.aborted ? Promise.reject(err) : ask()))
    },
    [lang.code],
    { enabled: visible },
  )
  return (
    <Link
      to={`/discover?lang=${lang.code}`}
      className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-4 transition duration-300 ease-petal hover:-translate-y-0.5 hover:shadow-soft focus-visible:outline-2 focus-visible:outline-focus"
    >
      <span className="font-display text-2xl font-semibold text-heading not-italic">
        {lang.label}
      </span>
      <span className="mt-auto pt-3 text-xs text-ink-faint tabular-nums">
        {count.status === 'success' ? `${formatNumber(count.data)} books` : count.status === 'error' ? 'Browse books' : <Skeleton className="h-3 w-16" />}
      </span>
    </Link>
  )
}

/* ------------------------------------------------------------------ page */

/** /world-map: books by country of origin (Wikidata) and by language (Open Library). */
export default function WorldMapPage() {
  // the language totals are slow to count, so they wait until the reader scrolls to them
  const [languagesRef, languagesInView] = useInView()
  useDocumentTitle('Literary World Map')
  const [params, setParams] = useSearchParams()
  const [names, setNames] = useState({})
  const iso = /^\d{3}$/.test(params.get('country') || '') ? params.get('country') : null
  const selected = iso
  const country = iso ? byIso.get(iso) || { iso, name: names[iso] || 'This country', books: 0 } : null
  const listed = snapshot.countries.length
  const totalBooks = snapshot.countries.reduce((n, c) => n + c.books, 0)

  const select = (iso, name) => {
    if (name) setNames((n) => ({ ...n, [iso]: name }))
    setParams({ country: iso }, { replace: true, preventScrollReset: true })
    requestAnimationFrame(() => document.getElementById('country-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'World map' }]}
        eyebrow="Countries & languages"
        title="Literary World Map"
        intro="Choose a country to meet the books it gave the world, or read by language."
        message={PAGE_MESSAGES.worldMap}
        flower="lavender"
      >
        <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
          <div>
            <dt className="text-xs text-ink-faint">Countries with books listed</dt>
            <dd className="mt-0.5 font-display text-3xl font-semibold text-heading tabular-nums">{formatNumber(listed)}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-faint">Books placed on the map</dt>
            <dd className="mt-0.5 font-display text-3xl font-semibold text-heading tabular-nums">{formatNumber(totalBooks)}</dd>
          </div>
        </dl>
      </PageHeader>

      <section aria-labelledby="map-title" className="container-garden py-10 md:py-14">
        <h2 id="map-title" className="sr-only">
          Map of books by country of origin
        </h2>
        <WorldMap selected={selected} onSelect={select} />
        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <Legend />
          <SourceNote
            source={WIKIDATA_SOURCE.name}
            url={WIKIDATA_SOURCE.url}
            note={`works with an Open Library record, by country of origin; counted ${formatDate(snapshot.retrieved)}`}
            className="mt-0"
          />
        </div>
        <p className="mt-3 max-w-3xl text-sm text-ink-faint">
          Wikidata is written by volunteers, so some countries are far more complete than others. A pale country often means its books
          haven’t been catalogued there yet, not that it has none.
        </p>
      </section>

      <div id="country-panel" className="container-garden scroll-mt-24">
        {country ? (
          <CountryBooks key={country.iso} country={country} />
        ) : (
          <div className="rounded-card border border-dashed border-line-strong p-6 text-center md:p-10">
            <p className="font-literary text-xl text-ink-soft">Tap a country on the map, or start with one of these.</p>
            <ul className="mt-5 flex flex-wrap justify-center gap-2">
              {['566', '356', '392', '152', '250', '818', '410', '076'].map((iso) => {
                const c = byIso.get(iso)
                return c ? (
                  <li key={iso}>
                    <button type="button" onClick={() => select(iso)} className="rounded-full">
                      <Chip tone="sage">{c.name}</Chip>
                    </button>
                  </li>
                ) : null
              })}
            </ul>
          </div>
        )}
      </div>

      <section aria-labelledby="countries-title" className="container-garden py-12 md:py-16">
        <SectionHeading id="countries-title" title="Every country on the map" intro="The same numbers as the map, as a list you can search." />
        <CountryList selected={selected} onSelect={select} />
      </section>

      <section ref={languagesRef} aria-labelledby="languages-title" className="border-t border-line bg-bg-alt">
        <div className="container-garden py-12 md:py-16">
          <SectionHeading id="languages-title" title="Read in another language" intro="Open Library editions in each language. Choose one to browse them." />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {LANGUAGES.map((l) => (
              <li key={l.code}>
                <LanguageTile lang={l} visible={languagesInView} />
              </li>
            ))}
          </ul>
          <SourceNote source="Open Library" url="https://openlibrary.org/search" note="books with at least one edition in that language" className="mt-6" />
        </div>
      </section>
    </>
  )
}

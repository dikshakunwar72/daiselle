import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { SearchIcon, ArrowRightIcon } from './Icons'
import BookCover from '@/components/books/BookCover'
import { coverUrl, searchBooks } from '@/services/openLibrary'
import { bookQuery, matchPlaces } from '@/pages/Search/searchSources'
import { cx } from '@/utils/cx'

const DELAY = 300

/** Suggestions while typing: matching DAISELLE sections at once, then books from Open Library. */
function useSuggestions(q) {
  const [books, setBooks] = useState({ q: '', list: [] })
  const term = q.trim()
  useEffect(() => {
    if (term.length < 2) return
    const ctrl = new AbortController()
    const t = setTimeout(() => {
      searchBooks({ q: bookQuery(term), limit: 5 }, { signal: ctrl.signal })
        .then((r) => setBooks({ q: term, list: r.books }))
        .catch(() => {})
    }, DELAY)
    return () => {
      clearTimeout(t)
      ctrl.abort()
    }
  }, [term])
  if (term.length < 2) return []
  const places = matchPlaces(term, 3).map((p) => ({ id: `p-${p.to}`, to: p.to, label: p.label, meta: p.kind }))
  const found = books.q === term ? books.list : []
  const bookItems = found.map((b) => ({
    id: `b-${b.id}`,
    to: `/books/${b.id}`,
    label: b.title,
    meta: [b.authors[0], b.year].filter(Boolean).join(', '),
    cover: coverUrl({ coverId: b.coverId }, 'S'),
  }))
  return [...places, ...bookItems, { id: 'all', to: `/search?q=${encodeURIComponent(term)}`, label: `See all results for “${term}”`, all: true }]
}

/**
 * Search field with suggestions (an ARIA combobox). Enter searches everything;
 * arrow keys move through the suggestions.
 */
export default function SearchBar({ size = 'md', placeholder = 'Search books, authors, characters, ISBN…', defaultValue = '', autoFocus = false, className }) {
  const [q, setQ] = useState(defaultValue)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const navigate = useNavigate()
  const id = useId()
  const listId = `${id}-list`
  const lg = size === 'lg'
  const rootRef = useRef(null)
  const items = useSuggestions(q)
  const showList = open && items.length > 0

  useEffect(() => {
    const close = (e) => !rootRef.current?.contains(e.target) && setOpen(false)
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [])

  const go = (to) => {
    setOpen(false)
    setActive(-1)
    navigate(to)
  }

  const onKeyDown = (e) => {
    if (!items.length) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setActive((i) => (i + 1) % items.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setOpen(true)
      setActive((i) => (i <= 0 ? items.length - 1 : i - 1))
    } else if (e.key === 'Escape') {
      setOpen(false)
      setActive(-1)
    }
  }

  return (
    <div ref={rootRef} className={cx('relative', className)}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          if (showList && active >= 0) return go(items[active].to)
          const query = q.trim()
          go(query ? `/search?q=${encodeURIComponent(query)}` : '/search')
        }}
        className={cx(
          'group flex items-center gap-2 rounded-full border border-line-strong bg-surface shadow-soft transition focus-within:border-primary focus-within:shadow-lift',
          lg ? 'h-16 pr-2 pl-6' : 'h-12 pr-1.5 pl-4',
        )}
      >
        <label htmlFor={id} className="sr-only">Search DAISELLE</label>
        <SearchIcon size={lg ? 22 : 19} className="text-ink-faint" />
        <input
          id={id}
          type="search"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && active >= 0 ? `${id}-${items[active].id}` : undefined}
          value={q}
          // eslint-disable-next-line jsx-a11y/no-autofocus
          autoFocus={autoFocus}
          onChange={(e) => {
            setQ(e.target.value)
            setOpen(true)
            setActive(-1)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          className={cx('min-w-0 flex-1 bg-transparent text-ink placeholder:text-ink-faint focus:outline-none', lg ? 'text-lg' : 'text-[0.95rem]')}
        />
        <button
          type="submit"
          className={cx(
            'inline-flex shrink-0 items-center gap-2 rounded-full bg-primary font-medium text-primary-ink transition hover:bg-primary-hover',
            lg ? 'h-12 px-6' : 'h-9 px-4 text-sm',
          )}
        >
          <span className="hidden sm:inline">Search</span>
          <ArrowRightIcon size={18} className="sm:hidden" />
          <span className="sr-only sm:hidden">Search</span>
        </button>
      </form>

      <ul
        id={listId}
        role="listbox"
        aria-label="Suggestions"
        hidden={!showList}
        className="panel-in absolute inset-x-0 top-full z-30 mt-2 max-h-[70vh] overflow-y-auto rounded-card border border-line bg-surface p-2 text-left shadow-lift"
      >
        {items.map((it, i) => (
          <li
            key={it.id}
            id={`${id}-${it.id}`}
            role="option"
            aria-selected={i === active}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => go(it.to)}
            onPointerEnter={() => setActive(i)}
            className={cx(
              'flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2',
              i === active && 'bg-primary-wash',
              it.all && 'mt-1 border-t border-line pt-3 text-sm font-semibold text-heading',
            )}
          >
            {it.cover !== undefined && (
              <span className="w-7 shrink-0">
                <BookCover src={it.cover} title={it.label} compact className="rounded" />
              </span>
            )}
            {it.all && <SearchIcon size={16} className="text-ink-faint" />}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-heading">{it.label}</span>
              {it.meta && <span className="block truncate text-xs text-ink-faint">{it.meta}</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

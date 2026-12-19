import { useId, useState } from 'react'
import { useNavigate } from 'react-router'
import { SearchIcon, ArrowRightIcon } from './Icons'
import { cx } from '@/utils/cx'

/** Search field that opens the search page with the query. Suggestions arrive in Step 9. */
export default function SearchBar({ size = 'md', placeholder = 'Search books, authors, characters, ISBN…', defaultValue = '', className }) {
  const [q, setQ] = useState(defaultValue)
  const navigate = useNavigate()
  const id = useId()
  const lg = size === 'lg'

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        const query = q.trim()
        navigate(query ? `/search?q=${encodeURIComponent(query)}` : '/search')
      }}
      className={cx(
        'group flex items-center gap-2 rounded-full border border-line-strong bg-surface shadow-soft transition focus-within:border-primary focus-within:shadow-lift',
        lg ? 'h-16 pr-2 pl-6' : 'h-12 pr-1.5 pl-4',
        className,
      )}
    >
      <label htmlFor={id} className="sr-only">Search DAISELLE</label>
      <SearchIcon size={lg ? 22 : 19} className="text-ink-faint" />
      <input
        id={id}
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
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
  )
}

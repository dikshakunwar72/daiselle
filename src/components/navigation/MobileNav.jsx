import { Link, NavLink } from 'react-router'
import { Dialog } from '@/components/common/Dialog'
import Logo from '@/components/botanical/Logo'
import FloralDivider from '@/components/botanical/FloralDivider'
import ThemeToggle from '@/components/common/ThemeToggle'
import { ChevronDownIcon, CloseIcon, SearchIcon, UserIcon } from '@/components/common/Icons'
import { NAV_ITEMS, GENRE_LINKS } from '@/utils/navigation'
import { useThemeStore } from '@/store/themeStore'
import { cx } from '@/utils/cx'

const rowLink = 'flex min-h-12 items-center rounded-xl px-3 text-[1.02rem] font-medium text-ink transition hover:bg-primary-wash'

/** Slide-in navigation drawer for phones and tablets. Native <dialog> traps focus and closes on Escape. */
export default function MobileNav({ open, onClose }) {
  const theme = useThemeStore((s) => s.theme)

  return (
    <Dialog open={open} onClose={onClose} placement="right" label="Menu">
      <div className="flex h-full flex-col overflow-y-auto border-l border-line bg-bg shadow-lift">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-bg px-4 py-3">
          <Logo size={36} compact />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="grid size-11 place-items-center rounded-full text-heading transition hover:bg-primary-wash"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="px-3 pt-4">
          <Link
            to="/search"
            onClick={onClose}
            className="flex h-12 items-center gap-3 rounded-full border border-line bg-surface px-4 text-ink-faint"
          >
            <SearchIcon size={19} /> Search books, authors, characters…
          </Link>
        </div>

        <nav aria-label="Mobile" className="flex-1 px-3 py-4">
          <ul className="space-y-0.5">
            {NAV_ITEMS.map((item) => {
              const groups = item.genres
                ? [{ title: 'Genres', links: [{ label: 'All genres', to: '/genres' }, ...GENRE_LINKS] }]
                : item.groups
              if (!groups) {
                return (
                  <li key={item.key}>
                    <NavLink
                      to={item.to}
                      end={item.to === '/'}
                      onClick={onClose}
                      className={({ isActive }) => cx(rowLink, isActive && 'bg-primary-wash text-heading')}
                    >
                      {item.label}
                    </NavLink>
                  </li>
                )
              }
              return (
                <li key={item.key}>
                  <details className="group">
                    <summary className={cx(rowLink, 'cursor-pointer list-none justify-between [&::-webkit-details-marker]:hidden')}>
                      {item.label}
                      <ChevronDownIcon size={18} className="text-ink-faint transition duration-300 group-open:rotate-180" />
                    </summary>
                    <div className="mb-2 ml-3 border-l border-line pl-2">
                      {groups.map((g) => (
                        <ul key={g.title}>
                          {g.links.map((l) => (
                            <li key={l.to}>
                              <Link
                                to={l.to}
                                onClick={onClose}
                                className="flex min-h-11 items-center rounded-lg px-3 text-ink-soft transition hover:bg-primary-wash hover:text-heading"
                              >
                                {l.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ))}
                    </div>
                  </details>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="space-y-4 border-t border-line px-4 py-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-ink-soft">{theme === 'dark' ? 'Night garden' : 'Morning garden'}</span>
            <ThemeToggle />
          </div>
          <Link
            to="/login"
            onClick={onClose}
            className="flex h-12 items-center justify-center gap-2 rounded-full bg-primary font-medium text-primary-ink"
          >
            <UserIcon size={19} /> Sign in or join
          </Link>
          <FloralDivider size={14} className="pt-2" />
        </div>
      </div>
    </Dialog>
  )
}

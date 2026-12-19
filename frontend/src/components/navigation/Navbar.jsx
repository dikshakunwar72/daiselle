import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import Logo from '@/components/botanical/Logo'
import { Lavender, Sunflower, Tulip } from '@/components/botanical/Flowers'
import ThemeToggle from '@/components/common/ThemeToggle'
import { ChevronDownIcon, MenuIcon, SearchIcon, UserIcon, ArrowRightIcon } from '@/components/common/Icons'
import MobileNav from './MobileNav'
import { NAV_ITEMS, GENRE_LINKS, isItemActive } from '@/utils/navigation'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import { cx } from '@/utils/cx'

const itemBase =
  'relative inline-flex h-10 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-[0.9rem] font-medium transition duration-200 2xl:px-3'

function useScrolled(threshold = 8) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [threshold])
  return scrolled
}

/* ------------------------------------------------------------------ panels */

function PanelLink({ link, onNavigate }) {
  return (
    <Link
      to={link.to}
      onClick={onNavigate}
      className="group block rounded-xl px-3 py-2 transition hover:bg-primary-wash focus-visible:bg-primary-wash"
    >
      <span className="flex items-center gap-1.5 font-medium text-ink group-hover:text-heading">
        {link.label}
        <ArrowRightIcon size={14} className="-translate-x-1 opacity-0 transition duration-300 ease-petal group-hover:translate-x-0 group-hover:opacity-100" />
      </span>
      {link.note && <span className="block text-sm text-ink-faint">{link.note}</span>}
    </Link>
  )
}

function DiscoverPanel({ item, onNavigate }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr_1fr_17rem]">
      {item.groups.map((g) => (
        <div key={g.title}>
          <p className="eyebrow mb-2 px-3">{g.title}</p>
          <ul>
            {g.links.map((l) => (
              <li key={l.to}><PanelLink link={l} onNavigate={onNavigate} /></li>
            ))}
          </ul>
        </div>
      ))}
      <div className="relative overflow-hidden rounded-2xl bg-lavender/45 p-5">
        <Lavender size={110} className="absolute -right-4 -bottom-3 opacity-80" />
        <p className="eyebrow text-ink-soft">A thought for the curious</p>
        <p className="relative mt-3 pr-10 font-literary text-xl leading-snug text-ink">“{PAGE_MESSAGES.discover}”</p>
      </div>
    </div>
  )
}

function GenresPanel({ onNavigate }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_17rem]">
      <div>
        <p className="eyebrow mb-3 px-3">Wander by genre</p>
        <ul className="grid grid-cols-3 gap-1">
          {GENRE_LINKS.map((g) => (
            <li key={g.to}>
              <Link
                to={g.to}
                onClick={onNavigate}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 font-medium text-ink transition hover:bg-primary-wash hover:text-heading"
              >
                <span className="size-2.5 rounded-full" style={{ background: `var(--${g.tone})` }} aria-hidden="true" />
                {g.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-tulip/40 p-5">
        <Tulip size={100} className="absolute -right-3 -bottom-2 opacity-80" />
        <p className="relative pr-12 font-literary text-xl leading-snug text-ink">“Every shelf is a different season of the same garden.”</p>
        <Link
          to="/genres"
          onClick={onNavigate}
          className="relative mt-6 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-heading underline decoration-2 underline-offset-4"
        >
          All genres & subgenres <ArrowRightIcon size={14} />
        </Link>
      </div>
    </div>
  )
}

function SimplePanel({ item, onNavigate }) {
  return (
    <div>
      {item.groups.map((g) => (
        <div key={g.title}>
          <p className="eyebrow mb-2 px-3">{g.title}</p>
          <ul>
            {g.links.map((l) => (
              <li key={l.to}><PanelLink link={l} onNavigate={onNavigate} /></li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ navbar */

export default function Navbar() {
  const { pathname, search } = useLocation()
  const scrolled = useScrolled()
  const [openKey, setOpenKey] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const navRef = useRef(null)
  const hoverTimer = useRef()

  // Close everything whenever the route changes.
  useEffect(() => {
    setOpenKey(null)
    setMobileOpen(false)
  }, [pathname, search])

  // Escape closes the open panel and returns focus to its trigger; outside clicks close it.
  useEffect(() => {
    if (!openKey) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        document.getElementById(`nav-trigger-${openKey}`)?.focus()
        setOpenKey(null)
      }
    }
    const onPointer = (e) => {
      if (!navRef.current?.contains(e.target)) setOpenKey(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [openKey])

  const hoverOpen = (key) => (e) => {
    if (e.pointerType !== 'mouse') return
    clearTimeout(hoverTimer.current)
    hoverTimer.current = setTimeout(() => setOpenKey(key), 90)
  }
  const hoverClose = (e) => {
    if (e.pointerType !== 'mouse') return
    clearTimeout(hoverTimer.current)
    hoverTimer.current = setTimeout(() => setOpenKey(null), 180)
  }
  const closePanel = () => setOpenKey(null)

  const openItem = NAV_ITEMS.find((i) => i.key === openKey)

  return (
    <header
      ref={navRef}
      onPointerLeave={hoverClose}
      className={cx(
        'sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300',
        scrolled || openKey ? 'border-line bg-bg/95 shadow-soft backdrop-blur-md' : 'border-transparent bg-bg/80',
      )}
    >
      <div className="container-garden flex h-[4.5rem] items-center gap-3">
        <Link to="/" aria-label="DAISELLE home" className="shrink-0 rounded-xl">
          <span className="hidden sm:inline"><Logo size={42} compact /></span>
          <span className="sm:hidden"><Logo size={34} compact /></span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main" className="mx-auto hidden xl:block">
          <ul className="flex items-center gap-0.5">
            {NAV_ITEMS.map((item) => {
              const active = isItemActive(item, pathname)
              const hasPanel = item.groups || item.genres
              if (!hasPanel) {
                return (
                  <li key={item.key} onPointerEnter={hoverClose}>
                    <NavLink
                      to={item.to}
                      end={item.to === '/'}
                      className={({ isActive }) =>
                        cx(itemBase, isActive ? 'bg-primary-wash text-heading' : 'text-ink-soft hover:text-heading hover:bg-primary-wash/60')
                      }
                    >
                      {item.label}
                    </NavLink>
                  </li>
                )
              }
              const open = openKey === item.key
              return (
                <li key={item.key} onPointerEnter={hoverOpen(item.key)}>
                  <button
                    type="button"
                    id={`nav-trigger-${item.key}`}
                    aria-expanded={open}
                    aria-controls={`nav-panel-${item.key}`}
                    onClick={() => setOpenKey(open ? null : item.key)}
                    className={cx(
                      itemBase,
                      active || open ? 'bg-primary-wash text-heading' : 'text-ink-soft hover:text-heading hover:bg-primary-wash/60',
                    )}
                  >
                    {item.label}
                    <ChevronDownIcon size={15} className={cx('transition duration-300 ease-petal', open && 'rotate-180')} />
                    {active && <span className="sr-only">(current section)</span>}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-0">
          <Link
            to="/search"
            aria-label="Search" className="group flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-line bg-surface px-3 text-ink-faint shadow-soft transition hover:border-line-strong hover:text-heading 2xl:pr-5"
          >
            <SearchIcon size={19} />
            <span className="hidden text-sm 2xl:inline" aria-hidden="true">Search</span>
          </Link>
          <ThemeToggle />
          <Link
            to="/login"
            className="hidden h-11 items-center gap-2 whitespace-nowrap rounded-full bg-primary pr-4 pl-3 text-sm font-medium text-primary-ink shadow-soft transition hover:bg-primary-hover sm:inline-flex"
          >
            <UserIcon size={19} /> Sign in
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-expanded={mobileOpen}
            className="grid size-11 place-items-center rounded-full border border-line bg-surface text-heading shadow-soft transition hover:border-line-strong xl:hidden"
          >
            <MenuIcon />
          </button>
        </div>
      </div>

      {/* Dropdown panel (desktop) */}
      {openItem && (
        <div
          id={`nav-panel-${openItem.key}`}
          role="region"
          aria-labelledby={`nav-trigger-${openItem.key}`}
          onPointerEnter={() => clearTimeout(hoverTimer.current)}
          className="absolute inset-x-0 top-full hidden xl:block"
        >
          <div className="container-garden">
            <div
              className={cx(
                'panel-in relative mx-auto mt-2 overflow-hidden rounded-card border border-line bg-surface p-5 shadow-lift',
                openItem.mega ? 'max-w-5xl' : 'max-w-md',
              )}
            >
              {!openItem.mega && (
                <Sunflower size={90} className="pointer-events-none absolute -top-6 -right-6 opacity-40" />
              )}
              {openItem.key === 'discover' && <DiscoverPanel item={openItem} onNavigate={closePanel} />}
              {openItem.genres && <GenresPanel onNavigate={closePanel} />}
              {!openItem.mega && <SimplePanel item={openItem} onNavigate={closePanel} />}
            </div>
          </div>
        </div>
      )}

      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </header>
  )
}

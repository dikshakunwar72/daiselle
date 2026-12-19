import { Link, useLocation } from 'react-router'
import { UserIcon } from '@/components/common/Icons'
import { initialsOf, useAuthStore } from '@/store/authStore'
import { cx } from '@/utils/cx'

/** "Sign in" when signed out; the reader's initials and name, linking to their journal, when signed in. */
export default function AccountLink({ className, block = false, onNavigate }) {
  const user = useAuthStore((s) => s.user)
  const { pathname } = useLocation()
  if (user) {
    return (
      <Link
        to="/journal"
        onClick={onNavigate}
        aria-label={`Your reading journal (signed in as ${user.name})`}
        className={cx(
          'items-center gap-2 whitespace-nowrap rounded-full border border-line bg-surface pr-4 pl-1.5 text-sm font-medium text-heading shadow-soft transition hover:border-line-strong',
          block ? 'flex h-12 justify-center' : 'h-11',
          className,
        )}
      >
        <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-lavender/80 text-xs font-semibold text-charcoal">
          {initialsOf(user.name)}
        </span>
        <span className="max-w-28 truncate">{block ? 'Your journal' : user.name.split(/\s+/)[0]}</span>
      </Link>
    )
  }
  const next = pathname.startsWith('/login') || pathname.startsWith('/register') ? '' : `?next=${encodeURIComponent(pathname)}`
  return (
    <Link
      to={`/login${next}`}
      onClick={onNavigate}
      className={cx(
        'items-center gap-2 whitespace-nowrap rounded-full bg-primary pr-4 pl-3 text-sm font-medium text-primary-ink shadow-soft transition hover:bg-primary-hover',
        block ? 'flex h-12 justify-center text-base' : 'h-11',
        className,
      )}
    >
      <UserIcon size={19} /> {block ? 'Sign in or join' : 'Sign in'}
    </Link>
  )
}

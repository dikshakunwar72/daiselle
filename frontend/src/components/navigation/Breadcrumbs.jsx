import { Link } from 'react-router'
import { cx } from '@/utils/cx'

/** items: [{ label, to? }]. The last item is the current page. */
export default function Breadcrumbs({ items = [], className }) {
  if (!items.length) return null
  const trail = [{ label: 'Home', to: '/' }, ...items]
  return (
    <nav aria-label="Breadcrumb" className={cx('text-sm', className)}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-ink-faint">
        {trail.map((item, i) => {
          const last = i === trail.length - 1
          return (
            <li key={`${item.label}-${i}`} className="flex items-center gap-2">
              {i > 0 && (
                <svg viewBox="0 0 12 12" className="size-2.5 text-sage" aria-hidden="true">
                  <path d="M2 10C2 5 5 2 10 2 10 7 7 10 2 10Z" fill="currentColor" />
                </svg>
              )}
              {last || !item.to ? (
                <span aria-current={last ? 'page' : undefined} className={cx(last && 'font-medium text-ink-soft')}>
                  {item.label}
                </span>
              ) : (
                <Link to={item.to} className="rounded transition hover:text-heading hover:underline underline-offset-4">
                  {item.label}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

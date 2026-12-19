import { Link } from 'react-router'
import { cx } from '@/utils/cx'

const TONES = {
  sage: 'bg-sage/55 dark:bg-sage',
  mint: 'bg-mint/70 dark:bg-mint',
  lavender: 'bg-lavender/70 dark:bg-lavender',
  plum: 'bg-plum/50 dark:bg-plum',
  tulip: 'bg-tulip/70 dark:bg-tulip',
  peach: 'bg-peach/70 dark:bg-peach',
  butter: 'bg-butter/80 dark:bg-butter',
  sunflower: 'bg-sunflower/60 dark:bg-sunflower',
  outline: 'border border-line-strong bg-transparent text-ink',
}

/** Small label for genres, tropes, statuses. Becomes a link when `to` is given. */
export default function Chip({ tone = 'sage', to, size = 'md', className, children, ...rest }) {
  const classes = cx(
    'inline-flex items-center gap-1.5 rounded-full font-medium text-charcoal',
    size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3.5 py-1 text-sm',
    TONES[tone] || TONES.sage,
    tone === 'outline' && '!text-ink',
    to && 'transition hover:-translate-y-0.5 hover:shadow-soft',
    className,
  )
  return to ? (
    <Link to={to} className={classes} {...rest}>{children}</Link>
  ) : (
    <span className={classes} {...rest}>{children}</span>
  )
}

/** Honest placeholder for missing data. Never replace with an invented value. */
export function NotAvailable({ label = 'Not available', className }) {
  return (
    <span
      className={cx(
        'inline-flex items-center rounded-full border border-dashed border-line-strong px-2.5 py-0.5 text-xs text-ink-faint',
        className,
      )}
    >
      {label}
    </span>
  )
}

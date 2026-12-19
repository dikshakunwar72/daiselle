import { Link } from 'react-router'
import { cx } from '@/utils/cx'

const VARIANTS = {
  primary:
    'bg-primary text-primary-ink shadow-soft hover:bg-primary-hover hover:shadow-lift hover:-translate-y-0.5',
  secondary:
    'border border-line-strong bg-surface text-heading hover:bg-primary-wash hover:-translate-y-0.5',
  soft: 'bg-primary-wash text-heading hover:bg-primary-soft',
  ghost: 'text-heading hover:bg-primary-wash',
  danger: 'bg-[#b5616f] text-white shadow-soft hover:bg-[#9f505e] dark:bg-tulip dark:text-charcoal dark:hover:bg-peach',
}

const SIZES = {
  sm: 'h-9 px-4 text-sm gap-1.5',
  md: 'h-11 px-5 text-[0.95rem] gap-2',
  lg: 'h-13 px-7 text-base gap-2.5',
  icon: 'size-11',
}

/**
 * Button, or a router Link when `to` is given, or an <a> when `href` is given.
 * Never smaller than 36px tall; `md` and up meet the 44px touch target.
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  to,
  href,
  className,
  children,
  type = 'button',
  ...rest
}) {
  const classes = cx(
    'inline-flex select-none items-center justify-center rounded-full font-medium whitespace-nowrap',
    'transition duration-300 ease-petal active:translate-y-0 active:scale-[0.98]',
    'disabled:pointer-events-none disabled:opacity-50',
    VARIANTS[variant],
    SIZES[size],
    className,
  )
  if (to) return <Link to={to} className={classes} {...rest}>{children}</Link>
  if (href)
    return (
      <a href={href} className={classes} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    )
  return <button type={type} className={classes} {...rest}>{children}</button>
}

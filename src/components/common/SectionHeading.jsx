import { Link } from 'react-router'
import { ArrowRightIcon } from './Icons'
import { cx } from '@/utils/cx'

/** Heading for a page section: eyebrow, title, one-line intro and an optional "View all" link. */
export default function SectionHeading({ id, eyebrow, title, intro, viewAllTo, viewAllLabel = 'View all', align = 'left', className }) {
  const centered = align === 'center'
  return (
    <header
      className={cx(
        'mb-8 flex flex-col gap-4 md:mb-10',
        centered ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between',
        className,
      )}
    >
      <div className={cx('max-w-2xl', centered && 'mx-auto')}>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 id={id} className="mt-2 text-3xl md:text-[2.6rem]">{title}</h2>
        {intro && <p className="mt-2 font-literary text-lg text-ink-soft">{intro}</p>}
      </div>
      {viewAllTo && (
        <Link
          to={viewAllTo}
          className="group inline-flex shrink-0 items-center gap-1.5 self-start rounded-full py-1 text-sm font-semibold text-heading md:self-auto"
        >
          <span className="underline decoration-line-strong decoration-2 underline-offset-4 transition group-hover:decoration-primary">
            {viewAllLabel}
          </span>
          <ArrowRightIcon size={16} className="transition duration-300 ease-petal group-hover:translate-x-1" />
        </Link>
      )}
    </header>
  )
}

import { useInView } from '@/hooks/useInView'
import SectionHeading from '@/components/common/SectionHeading'
import { BookGridSkeleton, EmptyState, ErrorState } from '@/components/common/States'
import { cx } from '@/utils/cx'

const TONES = {
  plain: '',
  wash: 'bg-bg-alt border-y border-line',
  sage: 'bg-primary-wash/60 border-y border-line',
  lavender: 'bg-lavender/20 border-y border-line',
  butter: 'bg-butter/25 border-y border-line',
  tulip: 'bg-tulip/15 border-y border-line',
}

/**
 * A homepage section. Its content only loads once it scrolls near the
 * viewport: `children` is a function receiving `inView`.
 */
export function HomeSection({ id, eyebrow, title, intro, viewAllTo, viewAllLabel, tone = 'plain', className, children }) {
  const [ref, inView] = useInView()
  const headingId = `${id}-title`
  return (
    <section ref={ref} id={id} aria-labelledby={headingId} className={cx('relative py-16 md:py-24', TONES[tone], className)}>
      <div className="container-garden">
        <SectionHeading id={headingId} eyebrow={eyebrow} title={title} intro={intro} viewAllTo={viewAllTo} viewAllLabel={viewAllLabel} />
        {typeof children === 'function' ? children(inView) : children}
      </div>
    </section>
  )
}

/**
 * Standard loading / error / empty handling for a data feed.
 * Renders `children(data)` once loaded.
 */
export function Feed({ result, skeleton, emptyTitle, emptyMessage, isEmpty = (d) => !d || (Array.isArray(d) && d.length === 0), children }) {
  if (result.status === 'idle' || result.status === 'loading') return skeleton ?? <BookGridSkeleton />
  if (result.status === 'error') return <ErrorState message={result.error} onRetry={result.retry} className="!py-8" />
  if (isEmpty(result.data)) return <EmptyState title={emptyTitle} message={emptyMessage} className="!py-8" />
  return children(result.data)
}

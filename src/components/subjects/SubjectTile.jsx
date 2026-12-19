import { Link } from 'react-router'
import { FLOWERS } from '@/components/botanical/Flowers'
import { Skeleton } from '@/components/common/States'
import { useAsync } from '@/hooks/useAsync'
import { getSubjectCount } from '@/services/openLibrary'
import { formatNumber } from '@/utils/format'
import { cx } from '@/utils/cx'

const TONES = {
  sage: 'bg-sage/40 dark:bg-sage/20',
  mint: 'bg-mint/50 dark:bg-mint/20',
  lavender: 'bg-lavender/45 dark:bg-lavender/20',
  plum: 'bg-plum/35 dark:bg-plum/20',
  tulip: 'bg-tulip/45 dark:bg-tulip/20',
  peach: 'bg-peach/45 dark:bg-peach/20',
  butter: 'bg-butter/55 dark:bg-butter/20',
  sunflower: 'bg-sunflower/45 dark:bg-sunflower/20',
}

/** A directory tile: flower, name, its literary line and the live Open Library work count. */
export default function SubjectTile({ to, label, line, subjectKey, flower = 'daisy', tone = 'sage', featured = false, className }) {
  const Flower = (FLOWERS.find((f) => f.key === flower) || FLOWERS[0]).Component
  const count = useAsync((signal) => getSubjectCount(subjectKey, { signal }), [subjectKey], { enabled: Boolean(subjectKey) })
  return (
    <article
      className={cx(
        'group relative flex h-full min-h-44 flex-col overflow-hidden rounded-card border border-line p-6 transition duration-500 ease-petal hover:-translate-y-1 hover:shadow-lift',
        TONES[tone] || TONES.sage,
        className,
      )}
    >
      <Flower
        size={featured ? 230 : 96}
        aria-hidden="true"
        className="absolute -right-4 -bottom-4 origin-bottom opacity-80 transition duration-700 ease-petal group-hover:-rotate-6 group-hover:scale-105"
      />
      <h3 className={cx('relative font-display leading-tight font-semibold text-heading', featured ? 'text-4xl md:text-6xl' : 'text-2xl md:text-3xl')}>
        <Link
          to={to}
          className="after:absolute after:inset-[-1.5rem] after:content-[''] focus-visible:outline-none focus-visible:after:rounded-card focus-visible:after:outline-2 focus-visible:after:outline-focus"
        >
          {label}
        </Link>
      </h3>
      {line && <p className={cx('relative mt-2 pr-12 font-literary text-ink-soft', featured ? 'max-w-[26rem] text-2xl md:text-3xl' : 'max-w-[22rem] text-lg')}>{line}</p>}
      <p className="relative mt-auto pt-6 text-sm text-ink-soft tabular-nums">
        {count.status === 'success' && count.data != null ? (
          `${formatNumber(count.data)} works`
        ) : count.status === 'error' ? null : subjectKey ? (
          <Skeleton className="h-4 w-24 bg-surface/60" />
        ) : null}
      </p>
    </article>
  )
}

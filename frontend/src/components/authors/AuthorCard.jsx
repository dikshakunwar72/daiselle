import { Link } from 'react-router'
import AuthorPortrait from './AuthorPortrait'
import { StarRating } from '@/components/common/Rating'
import { formatCompact } from '@/utils/format'
import { cx } from '@/utils/cx'

const year = (d) => d?.match(/\d{3,4}/)?.[0] || null

export function lifeSpan(birth, death) {
  const b = year(birth)
  const d = year(death)
  if (b && d) return `${b} – ${d}`
  if (b) return `Born ${b}`
  if (d) return `Died ${d}`
  return null
}

/** Directory card: cameo portrait, name, life years, best-known book and Open Library reader numbers. */
export default function AuthorCard({ author, className }) {
  const life = lifeSpan(author.birthDate, author.deathDate)
  return (
    <article className={cx('group relative flex flex-col items-center text-center', className)}>
      <AuthorPortrait
        id={author.id}
        name={author.name}
        className="w-32 text-base transition duration-500 ease-petal group-hover:-translate-y-1 sm:w-36"
      />
      <h3 className="mt-5 font-display text-xl leading-tight font-semibold text-heading">
        <Link
          to={`/authors/${author.id}`}
          className="after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-focus"
        >
          {author.name}
        </Link>
      </h3>
      {life && <p className="mt-0.5 text-sm text-ink-faint tabular-nums">{life}</p>}
      {author.topWork && (
        <p className="mt-2 line-clamp-2 font-literary text-[1.05rem] text-ink-soft">
          Best known for <em>{author.topWork}</em>
        </p>
      )}
      <p className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-ink-faint">
        {author.rating && (
          <span className="inline-flex items-center gap-1" title={`${author.rating.average.toFixed(2)} from ${author.rating.count} ratings on ${author.rating.source}`}>
            <StarRating value={author.rating.average} size={12} />
            <span className="font-medium text-ink-soft">{author.rating.average.toFixed(1)}</span>
          </span>
        )}
        {author.readers && <span>{formatCompact(author.readers)} readers</span>}
        {author.workCount != null && <span>{formatCompact(author.workCount)} {author.workCount === 1 ? 'work' : 'works'}</span>}
      </p>
    </article>
  )
}

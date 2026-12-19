import { TMDB_SOURCE, useTmdbEnabled } from '@/services/tmdb'
import { cx } from '@/utils/cx'

/** TMDB's required credit. Shown only when TMDB data is actually on the page. */
export default function TmdbNotice({ className }) {
  const enabled = useTmdbEnabled()
  if (!enabled) return null
  return (
    <p className={cx('text-xs text-ink-faint', className)}>
      Posters, synopses and audience scores from{' '}
      <a href={TMDB_SOURCE.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-heading">
        TMDB
      </a>
      . {TMDB_SOURCE.notice}
    </p>
  )
}

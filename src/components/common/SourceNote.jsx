import { cx } from '@/utils/cx'

/** "Source: Open Library": a small attribution under data-driven sections. */
export default function SourceNote({ source, url, note, className }) {
  return (
    <p className={cx('mt-4 text-xs text-ink-faint', className)}>
      Source:{' '}
      {url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-heading">
          {source}
        </a>
      ) : (
        source
      )}
      {note && <> · {note}</>}
    </p>
  )
}

import { useState } from 'react'
import { Daisy } from '@/components/botanical/Flowers'
import { cx } from '@/utils/cx'

/**
 * A book cover at a fixed 2:3 ratio (object-cover, never stretched).
 * When there's no cover, or the image fails, it shows a clearly labelled
 * "No cover available" card, never an invented cover. `compact` (for tiny
 * thumbnails) shows just a daisy, labelled for screen readers.
 */
export default function BookCover({ src, title, author, className, loading = 'lazy', sizes, compact = false }) {
  const [failed, setFailed] = useState(false)
  const showImage = src && !failed

  return (
    <div
      className={cx(
        'relative aspect-[2/3] w-full overflow-hidden rounded-[0.9rem] bg-sunken shadow-soft ring-1 ring-black/5',
        className,
      )}
    >
      {showImage ? (
        <img
          src={src}
          alt={`Cover of ${title}${author ? ` by ${author}` : ''}`}
          loading={loading}
          decoding="async"
          sizes={sizes}
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : compact ? (
        <div className="grid size-full place-items-center bg-gradient-to-b from-primary-wash to-sunken" role="img" aria-label="No cover available">
          <Daisy size={18} className="opacity-80" />
        </div>
      ) : (
        <div className="flex size-full flex-col items-center justify-between bg-gradient-to-b from-primary-wash to-sunken p-3 text-center">
          <span className="text-[0.62rem] font-semibold tracking-[0.18em] text-ink-faint uppercase">No cover available</span>
          <span className="line-clamp-4 font-display text-lg leading-tight font-semibold text-heading">{title}</span>
          <Daisy size={30} className="opacity-80" />
        </div>
      )}
      {/* soft spine highlight */}
      <span className="pointer-events-none absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/10 to-transparent" aria-hidden="true" />
    </div>
  )
}

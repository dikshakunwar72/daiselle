import { useState } from 'react'
import { authorPhotoUrl } from '@/services/openLibrary'
import { cx } from '@/utils/cx'

/* Pastel washes for authors without a photograph, picked by name so each keeps its colour. */
const WASHES = ['bg-sunflower/45', 'bg-tulip/45', 'bg-lavender/55', 'bg-mint/60', 'bg-peach/55', 'bg-butter/70']
const washFor = (name = '') => WASHES[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % WASHES.length]

const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter((w) => /^\p{Lu}/u.test(w))
    .map((w) => w[0])
    .slice(0, 2)
    .join('') || name[0] || '?'

/**
 * An oval cameo portrait from Open Library. When there is no photograph,
 * the author's initials sit on a pastel wash: never a stand-in face.
 */
export default function AuthorPortrait({ id, name, size = 'M', loading = 'lazy', className }) {
  const [failed, setFailed] = useState(false)
  return (
    <div className={cx('relative aspect-[4/5] overflow-hidden rounded-[50%] ring-1 ring-line-strong ring-offset-4 ring-offset-bg', className)}>
      {failed ? (
        <div className={cx('grid size-full place-items-center', washFor(name))}>
          <span className="font-display text-[2.6em] leading-none font-semibold text-charcoal/80" aria-hidden="true">
            {initials(name)}
          </span>
          <span className="sr-only">No photograph available</span>
        </div>
      ) : (
        <img
          src={authorPhotoUrl(id, size)}
          alt={`Portrait of ${name}`}
          loading={loading}
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      )}
    </div>
  )
}

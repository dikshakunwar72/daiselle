import { Link } from 'react-router'
import { FLOWERS } from '@/components/botanical/Flowers'
import { characterPath } from './characterLinks'
import { cx } from '@/utils/cx'

const flowerFor = (name = '') => FLOWERS[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % FLOWERS.length]

const capitalise = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)

/**
 * A herbarium-style label for one fictional character: a pressed flower,
 * the name, Wikidata's one-line description and the book they come from.
 */
export default function CharacterCard({ character, className }) {
  const { Component: Flower } = flowerFor(character.name)
  return (
    <article
      className={cx(
        'group relative flex h-full gap-4 rounded-2xl border border-line bg-surface p-5 transition duration-300 ease-petal',
        'hover:-translate-y-0.5 hover:border-line-strong hover:shadow-soft',
        className,
      )}
    >
      <Flower size={40} className="mt-1 shrink-0 -rotate-12 transition duration-500 ease-petal group-hover:rotate-0" aria-hidden="true" />
      <div className="min-w-0">
        <h3 className="font-display text-xl leading-tight font-semibold text-heading">
          <Link
            to={characterPath(character.name, character.id)}
            className="after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-focus"
          >
            {character.name}
          </Link>
        </h3>
        {character.description && <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{capitalise(character.description)}</p>}
        {(character.work || character.creators?.length > 0) && (
          <p className="mt-2 line-clamp-2 font-literary text-[1.02rem] text-ink">
            {character.work && (
              <>
                from <em>{character.work.title}</em>
              </>
            )}
            {character.creators?.length > 0 && (
              <span className="text-ink-soft">
                {character.work ? ', ' : ''}
                by {character.creators.slice(0, 2).join(' & ')}
              </span>
            )}
          </p>
        )}
        {character.wikipedias > 0 && (
          <p className="mt-2 text-xs text-ink-faint">
            Written about in {character.wikipedias} Wikipedia {character.wikipedias === 1 ? 'language' : 'languages'}
          </p>
        )}
      </div>
    </article>
  )
}

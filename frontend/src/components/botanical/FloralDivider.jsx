import { FLOWERS } from './Flowers'

/** A pressed-flower separator: a hairline with the five flowers in a row. */
export default function FloralDivider({ size = 18, className = '' }) {
  return (
    <div className={`flex items-center gap-4 ${className}`} role="separator" aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-line-strong to-line-strong" />
      <span className="flex items-center gap-2.5">
        {FLOWERS.map(({ key, Component }) => (
          <Component key={key} size={size} />
        ))}
      </span>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-line-strong to-line-strong" />
    </div>
  )
}

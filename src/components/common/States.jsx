import { useState } from 'react'
import { Daisy, Lily, Tulip, FLOWERS } from '@/components/botanical/Flowers'
import Button from './Button'
import { RefreshIcon } from './Icons'
import { STATE_MESSAGES, randomLoadingMessage } from '@/utils/literaryMessages'
import { cx } from '@/utils/cx'

/** A shimmering placeholder block. */
export function Skeleton({ className, style }) {
  return <div className={cx('animate-shimmer rounded-xl bg-sunken', className)} style={style} aria-hidden="true" />
}

/** Placeholder shaped like a book card (2:3 cover + two lines). */
export function BookCardSkeleton() {
  return (
    <div aria-hidden="true">
      <Skeleton className="aspect-[2/3] w-full rounded-2xl" />
      <Skeleton className="mt-3 h-4 w-4/5" />
      <Skeleton className="mt-2 h-3 w-1/2" />
    </div>
  )
}

export function BookGridSkeleton({ count = 6, className }) {
  return (
    <div role="status" aria-label="Loading books" className={cx('grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6', className)}>
      {Array.from({ length: count }, (_, i) => (
        <BookCardSkeleton key={i} />
      ))}
    </div>
  )
}

/** Five flowers blooming in turn, with a rotating literary loading line. */
export function LoadingBloom({ message, className }) {
  const [line] = useState(() => message || randomLoadingMessage())
  return (
    <div role="status" className={cx('flex flex-col items-center gap-4 py-16 text-center', className)}>
      <div className="flex items-end gap-2" aria-hidden="true">
        {FLOWERS.map(({ key, Component }, i) => (
          <Component key={key} size={26} className="animate-shimmer" style={{ animationDelay: `${i * 0.18}s` }} />
        ))}
      </div>
      <p className="font-literary text-lg text-ink-soft">{line}</p>
    </div>
  )
}

/** Nothing to show yet. */
export function EmptyState({ title = 'Nothing here yet', message = STATE_MESSAGES.empty, action, flower: Flower = Daisy, className }) {
  return (
    <div className={cx('mx-auto flex max-w-md flex-col items-center px-4 py-14 text-center', className)}>
      <div className="grid size-28 place-items-center rounded-full bg-primary-wash">
        <Flower size={72} className="animate-sway-slow origin-bottom" />
      </div>
      <h3 className="mt-6 text-3xl">{title}</h3>
      <p className="mt-2 font-literary text-lg text-ink-soft">{message}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

/** Something failed. Offers a retry when `onRetry` is given. */
export function ErrorState({ title = 'A page slipped out', message = STATE_MESSAGES.error, onRetry, className }) {
  return (
    <div role="alert" className={cx('mx-auto flex max-w-md flex-col items-center px-4 py-14 text-center', className)}>
      <div className="grid size-28 place-items-center rounded-full bg-tulip/35">
        <Tulip size={72} className="rotate-[14deg]" />
      </div>
      <h3 className="mt-6 text-3xl">{title}</h3>
      <p className="mt-2 text-ink-soft">{message}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-6" onClick={onRetry}>
          <RefreshIcon size={18} /> Try again
        </Button>
      )}
    </div>
  )
}

/** A small "coming in a later step" note, used by placeholder pages. */
export function GrowingNotice({ children }) {
  return (
    <div className="flex items-center gap-4 rounded-card border border-dashed border-line-strong bg-surface/60 p-5">
      <Lily size={44} className="shrink-0" />
      <p className="text-ink-soft">{children}</p>
    </div>
  )
}

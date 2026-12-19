import { useEffect, useId, useRef } from 'react'
import { CloseIcon } from './Icons'
import { cx } from '@/utils/cx'

/**
 * Accessible dialog built on the native <dialog> element: it traps focus,
 * closes on Escape and returns focus to the trigger on close.
 *  - placement "center": a modal card
 *  - placement "right": a full-height side drawer (mobile navigation)
 */
export function Dialog({ open, onClose, placement = 'center', labelledBy, label, width, className, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : label}
      onCancel={(e) => {
        e.preventDefault()
        onClose?.()
      }}
      onClick={(e) => {
        // A click on the backdrop lands on the <dialog> itself.
        if (e.target === e.currentTarget) onClose?.()
      }}
      className={cx(
        'daiselle-dialog max-h-none max-w-none bg-transparent p-0 text-ink',
        placement === 'right'
          ? 'dialog-right h-dvh w-[min(24rem,100vw)]'
          : cx('dialog-center m-auto', width || 'w-[min(34rem,calc(100vw-2rem))]'),
        className,
      )}
    >
      {open && children}
    </dialog>
  )
}

/** Centered modal with a title, close button and body. */
export function Modal({ open, onClose, title, description, children, footer, size = 'md' }) {
  const titleId = useId()
  return (
    <Dialog
      open={open}
      onClose={onClose}
      labelledBy={titleId}
      width={size === 'lg' ? 'w-[min(48rem,calc(100vw-2rem))]' : undefined}
    >
      <div className="relative max-h-[85dvh] overflow-y-auto rounded-card border border-line bg-surface p-6 shadow-lift md:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-4 right-4 grid size-10 place-items-center rounded-full text-ink-faint transition hover:bg-primary-wash hover:text-heading"
        >
          <CloseIcon />
        </button>
        <h2 id={titleId} className="pr-10 text-3xl">{title}</h2>
        {description && <p className="mt-2 text-ink-soft">{description}</p>}
        <div className="mt-5">{children}</div>
        {footer && <div className="mt-7 flex flex-wrap justify-end gap-3">{footer}</div>}
      </div>
    </Dialog>
  )
}

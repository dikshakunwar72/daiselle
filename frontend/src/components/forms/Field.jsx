import { useId, useState } from 'react'
import { cx } from '@/utils/cx'

export const inputClass =
  'w-full rounded-2xl border border-line-strong bg-surface px-4 py-3 text-ink placeholder:text-ink-faint transition hover:border-primary focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus aria-[invalid=true]:border-[#b5616f] dark:aria-[invalid=true]:border-tulip'

/**
 * Labelled form field with hint and error text wired to the input.
 * `children` is a render function receiving the props for the control.
 */
export default function Field({ label, hint, error, optional, className, children }) {
  const id = useId()
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-heading">
        {label}
        {optional && <span className="font-normal text-ink-faint"> (optional)</span>}
      </label>
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined, className: inputClass })}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-ink-faint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm text-[#9f505e] dark:text-tulip">
          {error}
        </p>
      )}
    </div>
  )
}

/** Password input with a show / hide toggle. */
export function PasswordInput({ className, ...props }) {
  const [shown, setShown] = useState(false)
  return (
    <div className="relative">
      <input {...props} type={shown ? 'text' : 'password'} className={cx(className, 'pr-20')} />
      <button
        type="button"
        onClick={() => setShown((s) => !s)}
        aria-pressed={shown}
        className="absolute inset-y-1.5 right-1.5 rounded-xl px-3 text-sm font-medium text-ink-soft transition hover:bg-primary-wash hover:text-heading"
      >
        {shown ? 'Hide' : 'Show'}
        <span className="sr-only"> password</span>
      </button>
    </div>
  )
}

import { useId } from 'react'
import { ChevronDownIcon } from './Icons'
import { cx } from '@/utils/cx'

/** Styled native <select>: accessible and works well on touch devices. options: [{ value, label }] */
export default function SortSelect({ label = 'Sort by', value, onChange, options = [], className }) {
  const id = useId()
  return (
    <div className={cx('flex items-center gap-2.5', className)}>
      <label htmlFor={id} className="text-sm whitespace-nowrap text-ink-faint">{label}</label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 cursor-pointer appearance-none rounded-full border border-line-strong bg-surface py-0 pr-10 pl-4 text-sm font-medium text-ink transition hover:border-primary focus-visible:outline-2 focus-visible:outline-focus"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <ChevronDownIcon size={16} className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink-faint" />
      </div>
    </div>
  )
}

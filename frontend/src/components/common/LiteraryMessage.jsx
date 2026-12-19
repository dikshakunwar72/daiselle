import { FLOWERS } from '@/components/botanical/Flowers'
import { cx } from '@/utils/cx'

/**
 * DAISELLE's own literary line for a page or section.
 * These are original brand messages, not quotations, so they are not attributed.
 *  - variant "banner": centered, framed by two flowers
 *  - variant "inline": left aligned, with a single flower
 */
export default function LiteraryMessage({ children, flower = 'daisy', variant = 'inline', className }) {
  const Flower = (FLOWERS.find((f) => f.key === flower) || FLOWERS[0]).Component

  if (variant === 'banner') {
    return (
      <div className={cx('mx-auto flex max-w-2xl items-center justify-center gap-4 text-center', className)}>
        <Flower size={26} className="hidden shrink-0 opacity-90 sm:block" />
        <p className="font-literary text-xl leading-snug text-ink-soft md:text-2xl">{children}</p>
        <Flower size={26} className="hidden shrink-0 -scale-x-100 opacity-90 sm:block" />
      </div>
    )
  }

  return (
    <div className={cx('flex items-start gap-3', className)}>
      <Flower size={22} className="mt-1 shrink-0" />
      <p className="border-l border-line-strong pl-3 font-literary text-lg leading-snug text-ink-soft md:text-xl">
        {children}
      </p>
    </div>
  )
}

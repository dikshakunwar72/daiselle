import Breadcrumbs from '@/components/navigation/Breadcrumbs'
import LiteraryMessage from './LiteraryMessage'
import { FLOWERS } from '@/components/botanical/Flowers'
import { cx } from '@/utils/cx'

/**
 * Header for every internal page: breadcrumbs, eyebrow, title, the page's
 * literary message and a decorative flower that varies by page.
 */
export default function PageHeader({ crumbs = [], eyebrow, title, intro, message, flower = 'daisy', children, className }) {
  const Flower = (FLOWERS.find((f) => f.key === flower) || FLOWERS[0]).Component
  return (
    <header className={cx('relative overflow-hidden border-b border-line', className)}>
      <div
        className="pointer-events-none absolute -top-10 -right-10 hidden opacity-[0.55] md:block"
        aria-hidden="true"
      >
        <Flower size={260} className="animate-sway-slow origin-bottom" />
      </div>
      <div className="container-garden relative pt-8 pb-12 md:pt-10 md:pb-16">
        <Breadcrumbs items={crumbs} />
        <div className="mt-8 max-w-3xl md:mt-12">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className="mt-3 text-5xl md:text-6xl">{title}</h1>
          {intro && <p className="mt-4 max-w-2xl text-lg text-ink-soft">{intro}</p>}
          {message && (
            <LiteraryMessage flower={flower} className="mt-6">
              {message}
            </LiteraryMessage>
          )}
          {children}
        </div>
      </div>
    </header>
  )
}

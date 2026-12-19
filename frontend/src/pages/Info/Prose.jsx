import { cx } from '@/utils/cx'

/** Long-form text page: a contents list beside readable sections. */
export function ProseLayout({ sections, updated, children }) {
  return (
    <div className="container-garden grid gap-10 py-12 md:py-16 lg:grid-cols-[14rem_1fr] lg:gap-16">
      <nav aria-label="On this page" className="lg:sticky lg:top-28 lg:self-start">
        <p className="text-sm font-semibold text-ink-soft">On this page</p>
        <ul className="mt-3 space-y-1.5 text-sm">
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="text-ink-soft underline-offset-4 hover:text-heading hover:underline">
                {s.title}
              </a>
            </li>
          ))}
        </ul>
        {updated && <p className="mt-6 text-xs text-ink-faint">Last updated {updated}</p>}
      </nav>
      <div className="max-w-[68ch] space-y-12">{children}</div>
    </div>
  )
}

export function ProseSection({ id, title, children, className }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={cx('scroll-mt-28', className)}>
      <h2 id={`${id}-h`} className="text-3xl md:text-4xl">{title}</h2>
      <div className="mt-4 space-y-4 text-[1.05rem] leading-relaxed text-ink [&_a]:font-medium [&_a]:text-heading [&_a]:underline [&_a]:decoration-line-strong [&_a]:underline-offset-4 hover:[&_a]:decoration-primary [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  )
}

export const ext = { target: '_blank', rel: 'noopener noreferrer' }

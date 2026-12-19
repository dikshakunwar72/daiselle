import { Link } from 'react-router'
import Logo from '@/components/botanical/Logo'
import { Daisy, Lavender, Lily, Sunflower, Tulip } from '@/components/botanical/Flowers'
import { GithubIcon } from '@/components/common/Icons'
import { FOOTER_COLUMNS, PROJECT_REPO } from '@/utils/navigation'
import { FOOTER_MESSAGE } from '@/utils/literaryMessages'

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-line bg-bg-alt">
      {/* a little meadow along the top edge */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between px-[6%] opacity-70" aria-hidden="true">
        <Tulip size={54} className="-mt-1 animate-sway origin-bottom" />
        <Lavender size={60} className="-mt-2 hidden animate-sway-slow origin-bottom sm:block" />
        <Daisy size={34} className="mt-3 hidden md:block" />
        <Sunflower size={44} className="mt-1 hidden lg:block" />
        <Lily size={40} className="mt-2" />
      </div>

      <div className="container-garden relative pt-24 pb-10">
        <p className="mx-auto max-w-2xl text-center font-literary text-2xl leading-snug text-ink-soft md:text-3xl">
          “{FOOTER_MESSAGE}”
        </p>

        <div className="mt-16 grid gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo size={48} />
            <p className="mt-5 max-w-sm text-ink-soft">
              A worldwide literary encyclopedia and book-to-screen discovery garden. Every book, author, character and
              adaptation here is drawn from named, verifiable sources.
            </p>
            <a
              href={PROJECT_REPO}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-full border border-line-strong bg-surface px-4 text-sm font-medium text-heading transition hover:bg-primary-wash"
            >
              <GithubIcon size={18} /> DAISELLE on GitHub
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="font-sans text-xs font-semibold tracking-[0.2em] text-ink-faint uppercase">{col.title}</h2>
              <ul className="mt-4 space-y-1">
                {col.links.map((l) => (
                  <li key={l.to}>
                    <Link
                      to={l.to}
                      className="inline-flex min-h-9 items-center text-ink-soft transition hover:text-heading hover:underline underline-offset-4"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-line pt-6 text-sm text-ink-faint md:flex-row md:items-center md:justify-between">
          <p>© {year} DAISELLE. Where stories bloom, worlds unfold, and every reader belongs.</p>
          <p>
            Book data from{' '}
            <a href="https://openlibrary.org" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-heading">
              Open Library
            </a>
            . Covers and ratings belong to their sources.
          </p>
        </div>
      </div>
    </footer>
  )
}

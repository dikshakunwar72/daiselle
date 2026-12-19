import { useEffect, useState } from 'react'
import Logo, { LogoEmblem } from '@/components/botanical/Logo'
import FloralDivider from '@/components/botanical/FloralDivider'
import { FLOWERS } from '@/components/botanical/Flowers'
import ThemeToggle from '@/components/common/ThemeToggle'
import { useThemeStore } from '@/store/themeStore'
import { PAGE_MESSAGES, BRAND_LINE } from '@/utils/literaryMessages'

const SURFACES = [
  { token: 'bg', label: 'Background', cls: 'bg-bg' },
  { token: 'bg-alt', label: 'Background alt', cls: 'bg-bg-alt' },
  { token: 'surface', label: 'Surface / cards', cls: 'bg-surface' },
  { token: 'surface-sunken', label: 'Sunken', cls: 'bg-sunken' },
  { token: 'primary', label: 'Primary', cls: 'bg-primary' },
  { token: 'primary-soft', label: 'Primary soft', cls: 'bg-primary-soft' },
  { token: 'heading', label: 'Headings', cls: 'bg-heading' },
  { token: 'ink', label: 'Body text', cls: 'bg-ink' },
]

const ACCENTS = [
  { token: 'butter', label: 'Butter' },
  { token: 'sunflower', label: 'Sunflower' },
  { token: 'lavender', label: 'Lavender' },
  { token: 'plum', label: 'Dusty purple' },
  { token: 'tulip', label: 'Tulip' },
  { token: 'peach', label: 'Peach' },
  { token: 'sage', label: 'Sage' },
  { token: 'mint', label: 'Mint' },
]

/** Reads the live value of each CSS token, so the hex codes update with the theme. */
function useTokenValues(tokens) {
  const theme = useThemeStore((s) => s.theme)
  const [values, setValues] = useState({})
  useEffect(() => {
    // Wait a frame so the new theme class is applied before reading.
    const id = requestAnimationFrame(() => {
      const styles = getComputedStyle(document.documentElement)
      setValues(Object.fromEntries(tokens.map((t) => [t, styles.getPropertyValue(`--${t}`).trim()])))
    })
    return () => cancelAnimationFrame(id)
  }, [theme, tokens])
  return values
}

const ALL_TOKENS = [...SURFACES.map((s) => s.token), ...ACCENTS.map((a) => a.token)]

function SectionHeading({ eyebrow, title, intro }) {
  return (
    <header className="mb-8 max-w-2xl">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-2 text-4xl md:text-5xl">{title}</h2>
      {intro && <p className="mt-3 font-literary text-lg text-ink-soft">{intro}</p>}
    </header>
  )
}

export default function DesignSystemPage() {
  const theme = useThemeStore((s) => s.theme)
  const values = useTokenValues(ALL_TOKENS)

  return (
    <div className="pb-24">
      {/* Temporary top bar: the real navbar arrives in Step 2 */}
      <div className="border-b border-line bg-surface/70 backdrop-blur-sm">
        <div className="container-garden flex items-center justify-between py-3">
          <Logo size={46} />
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-ink-faint sm:inline">
              {theme === 'dark' ? 'Night garden' : 'Morning garden'}
            </span>
            <ThemeToggle />
          </div>
        </div>
      </div>

      {/* Intro */}
      <section className="container-garden pt-16 pb-12 text-center md:pt-24">
        <p className="eyebrow">Step 1 · Foundation</p>
        <h1 className="mx-auto mt-4 max-w-3xl text-5xl md:text-7xl">The seeds of the garden</h1>
        <p className="mx-auto mt-5 max-w-xl font-literary text-xl text-ink-soft md:text-2xl">
          “{PAGE_MESSAGES.designSystem}”
        </p>
        <FloralDivider className="mx-auto mt-10 max-w-xl" />
      </section>

      {/* Flowers */}
      <section className="container-garden py-12" aria-labelledby="flowers-title">
        <SectionHeading
          eyebrow="The five guardians"
          title={<span id="flowers-title">Five flowers, one garden</span>}
          intro="Each flower watches over a corner of the library, and none of them grows taller than the books."
        />
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {FLOWERS.map(({ key, name, Component, meaning, accent }, i) => (
            <li
              key={key}
              className="group relative overflow-hidden rounded-card border border-line bg-surface p-6 text-center shadow-soft transition duration-500 ease-petal hover:-translate-y-1 hover:shadow-lift"
            >
              <span
                className="absolute inset-x-0 top-0 h-1.5"
                style={{ background: `var(--${accent})` }}
                aria-hidden="true"
              />
              <div
                className="mx-auto grid size-28 place-items-center rounded-full"
                style={{ background: `color-mix(in oklab, var(--${accent}) 28%, transparent)` }}
              >
                <Component
                  size={84}
                  className="animate-sway"
                  style={{ animationDelay: `${i * -1.2}s`, transformOrigin: '50% 80%' }}
                />
              </div>
              <h3 className="mt-5 text-2xl">{name}</h3>
              <p className="mt-1 text-sm text-ink-faint">{meaning}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Logo */}
      <section className="container-garden py-12" aria-labelledby="logo-title">
        <SectionHeading
          eyebrow="Identity"
          title={<span id="logo-title">The emblem</span>}
          intro="An open book with the five flowers growing from its spine."
        />
        <div className="grid gap-4 md:grid-cols-3">
          <div className="grid place-items-center rounded-card border border-line bg-surface p-10 shadow-soft md:col-span-2">
            <Logo size={88} />
          </div>
          <div className="flex items-end justify-around gap-4 rounded-card border border-line bg-sunken p-10">
            <LogoEmblem size={72} />
            <LogoEmblem size={48} />
            <LogoEmblem size={32} />
          </div>
        </div>
      </section>

      {/* Colour */}
      <section className="container-garden py-12" aria-labelledby="colour-title">
        <SectionHeading
          eyebrow="Pastel botanical palette"
          title={<span id="colour-title">Colour, in two seasons</span>}
          intro="Switch the theme above: every token below re-tints itself, and the hex codes update."
        />
        <h3 className="mb-4 font-sans text-sm font-semibold tracking-wide text-ink-soft uppercase">
          Surfaces & interface
        </h3>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SURFACES.map(({ token, label, cls }) => (
            <li key={token} className="overflow-hidden rounded-2xl border border-line bg-surface">
              <div className={`h-20 ${cls} border-b border-line`} />
              <div className="px-4 py-3">
                <p className="text-sm font-medium text-ink">{label}</p>
                <p className="font-mono text-xs text-ink-faint">{values[token] || '…'}</p>
              </div>
            </li>
          ))}
        </ul>
        <h3 className="mt-10 mb-4 font-sans text-sm font-semibold tracking-wide text-ink-soft uppercase">
          Botanical accents
        </h3>
        <ul className="grid grid-cols-4 gap-3 lg:grid-cols-8">
          {ACCENTS.map(({ token, label }) => (
            <li key={token} className="text-center">
              <div
                className="mx-auto aspect-square w-full max-w-24 rounded-full border border-line shadow-soft"
                style={{ background: `var(--${token})` }}
              />
              <p className="mt-2 text-sm font-medium text-ink">{label}</p>
              <p className="font-mono text-[0.7rem] text-ink-faint">{values[token] || '…'}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Typography */}
      <section className="container-garden py-12" aria-labelledby="type-title">
        <SectionHeading
          eyebrow="Typography"
          title={<span id="type-title">Cormorant Garamond & DM Sans</span>}
          intro="A literary serif for headings and messages, a clean sans for everything you read and tap."
        />
        <div className="grid gap-6 rounded-card border border-line bg-surface p-8 shadow-soft md:grid-cols-[1.4fr_1fr] md:p-12">
          <div>
            <p className="eyebrow">Display · Cormorant Garamond 600</p>
            <p className="mt-3 font-display text-5xl leading-[1.05] font-semibold text-heading md:text-6xl">
              Where Every Story Finds Its Garden.
            </p>
            <p className="eyebrow mt-8">Literary italic · Cormorant Garamond 500</p>
            <p className="mt-3 font-literary text-2xl text-ink-soft">
              “Somewhere between the pages, you will find a world of your own.”
            </p>
          </div>
          <div className="border-t border-line pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-8">
            <p className="eyebrow">Body · DM Sans 400</p>
            <p className="mt-3 text-ink">
              Discover extraordinary books, unforgettable characters, brilliant authors and cinematic worlds. A
              little garden for curious minds and endless stories.
            </p>
            <p className="eyebrow mt-8">Scale</p>
            <ul className="mt-3 space-y-1 text-ink-soft">
              <li className="font-display text-4xl text-heading">Heading 1</li>
              <li className="font-display text-3xl text-heading">Heading 2</li>
              <li className="font-display text-2xl text-heading">Heading 3</li>
              <li className="text-base">Body text</li>
              <li className="text-sm text-ink-faint">Caption & metadata</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Buttons & chips (full components arrive in Step 2) */}
      <section className="container-garden py-12" aria-labelledby="ui-title">
        <SectionHeading
          eyebrow="Interface preview"
          title={<span id="ui-title">Buttons & chips</span>}
          intro="A first look. In Step 2 these become reusable components."
        />
        <div className="flex flex-wrap items-center gap-3 rounded-card border border-line bg-surface p-8 shadow-soft">
          <button className="rounded-full bg-primary px-6 py-3 font-medium text-primary-ink shadow-soft transition duration-300 ease-petal hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-lift">
            Discover Books
          </button>
          <button className="rounded-full border border-line-strong bg-surface px-6 py-3 font-medium text-heading transition duration-300 ease-petal hover:-translate-y-0.5 hover:bg-primary-wash">
            Explore the Literary World
          </button>
          <button className="rounded-full px-5 py-3 font-medium text-heading underline-offset-4 hover:underline">
            View all →
          </button>
          <span className="mx-2 hidden h-8 w-px bg-line sm:block" aria-hidden="true" />
          {['Fantasy', 'Romance', 'Mystery', 'Poetry', 'Biography'].map((g, i) => (
            <span
              key={g}
              className="rounded-full px-3.5 py-1.5 text-sm font-medium text-charcoal"
              style={{ background: `var(--${['lavender', 'tulip', 'sage', 'butter', 'peach'][i]})` }}
            >
              {g}
            </span>
          ))}
          <span className="rounded-full border border-dashed border-line-strong px-3.5 py-1.5 text-sm text-ink-faint">
            Rating: Not available
          </span>
        </div>
      </section>

      <footer className="container-garden pt-12 text-center">
        <FloralDivider size={14} className="mx-auto max-w-md" />
        <p className="mt-6 font-literary text-lg text-ink-soft">{BRAND_LINE}</p>
      </footer>
    </div>
  )
}

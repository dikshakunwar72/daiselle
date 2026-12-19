import { Link } from 'react-router'
import HeroBouquet, { DriftingPetals } from '@/components/botanical/HeroBouquet'
import FloralDivider from '@/components/botanical/FloralDivider'
import SearchBar from '@/components/common/SearchBar'
import Button from '@/components/common/Button'
import LiteraryMessage from '@/components/common/LiteraryMessage'
import { ArrowRightIcon, GlobeIcon } from '@/components/common/Icons'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import { WORLD_WORDS } from './WorldWords'

const QUICK = [
  { label: 'Classics', to: '/collections' },
  { label: 'Translated fiction', to: '/books?filter=translated' },
  { label: 'Books turned films', to: '/adaptations' },
  { label: 'Memoirs', to: '/biographies' },
]

export default function Hero() {
  return (
    <section className="relative overflow-hidden" aria-labelledby="hero-title">
      <DriftingPetals count={8} />
      <div className="container-garden relative grid items-center gap-10 pt-10 pb-14 md:pt-16 lg:grid-cols-[1fr_1fr] lg:gap-6 lg:pb-20">
        <div className="max-w-2xl">
          <p className="eyebrow">A worldwide literary encyclopedia</p>
          <h1 id="hero-title" className="mt-4 text-[3.1rem] leading-[1.02] sm:text-6xl lg:text-[5.2rem]">
            Where Every Story <em className="font-medium text-primary not-italic md:italic">Finds</em> Its Garden.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ink-soft md:text-xl">
            Discover extraordinary books, unforgettable characters, brilliant authors and cinematic worlds. A little
            garden for curious minds and endless stories.
          </p>
          <SearchBar size="lg" className="mt-8 max-w-xl" />
          <ul className="mt-4 flex flex-wrap gap-2 text-sm" aria-label="Popular paths">
            {QUICK.map((q) => (
              <li key={q.label}>
                <Link
                  to={q.to}
                  className="inline-flex min-h-9 items-center rounded-full border border-line px-3 text-ink-soft transition hover:border-line-strong hover:bg-surface hover:text-heading"
                >
                  {q.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/discover" size="lg">
              Discover Books <ArrowRightIcon size={18} />
            </Button>
            <Button to="/world-map" variant="secondary" size="lg">
              <GlobeIcon size={19} /> Explore the Literary World
            </Button>
          </div>
        </div>
        <div className="relative xl:flex xl:min-h-[49rem] xl:items-center">
          <div className="relative z-10 mx-auto w-full max-w-[17rem] sm:max-w-[18rem] lg:max-w-[16rem] xl:max-w-[17.5rem]">
            <HeroBouquet className="w-full drop-shadow-sm" />
          </div>
          {/* book love in many languages, floating around the bouquet */}
          <ul aria-label="Book love in many languages" className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-4 xl:absolute xl:inset-0 xl:mt-0 xl:block">
            {WORLD_WORDS.map((w, i) => (
              <li
                key={w.lang}
                lang={w.lang}
                dir={w.dir}
                title={w.meaning}
                style={{
                  left: `${w.at.x}%`,
                  top: `${w.at.y}%`,
                  '--tilt': `${w.at.r}deg`,
                  animationDelay: `${i * -0.9}s`,
                  animationDuration: `${7 + (i % 4) * 1.5}s`,
                }}
                className={`text-center xl:absolute xl:w-max xl:max-w-[7.5rem] xl:[translate:-50%_-50%] xl:[rotate:var(--tilt)] xl:animate-float ${w.nowrap ? 'xl:max-w-none xl:whitespace-nowrap' : ''} ${w.mobile ? '' : 'hidden xl:block'}`}
              >
                <span className={`block font-literary leading-snug text-ink-soft ${w.big ? 'text-2xl xl:text-xl' : 'text-[0.95rem] xl:text-[0.82rem]'}`}>{w.text}</span>
                <span className="mt-0.5 block text-[0.62rem] font-semibold tracking-[0.18em] xl:text-[0.55rem] xl:tracking-[0.16em] text-ink-faint uppercase">
                  {w.language}
                </span>
                <span className="sr-only" lang="en">{`, meaning: ${w.meaning}`}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="container-garden pb-14">
        <FloralDivider size={16} className="mx-auto mb-8 max-w-lg" />
        <LiteraryMessage variant="banner" flower="tulip">
          {PAGE_MESSAGES.home}
        </LiteraryMessage>
      </div>
    </section>
  )
}

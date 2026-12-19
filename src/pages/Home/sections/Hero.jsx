import { Link } from 'react-router'
import HeroBouquet, { DriftingPetals } from '@/components/botanical/HeroBouquet'
import FloralDivider from '@/components/botanical/FloralDivider'
import SearchBar from '@/components/common/SearchBar'
import Button from '@/components/common/Button'
import LiteraryMessage from '@/components/common/LiteraryMessage'
import { ArrowRightIcon, GlobeIcon } from '@/components/common/Icons'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'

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
      <div className="container-garden relative grid items-center gap-10 pt-10 pb-14 md:pt-16 lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:pb-20">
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
        <div className="relative mx-auto w-full max-w-[17rem] sm:max-w-[20rem] lg:max-w-[23rem]">
          <HeroBouquet className="w-full drop-shadow-sm" />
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

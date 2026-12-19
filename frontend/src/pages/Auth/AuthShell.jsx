import { Link } from 'react-router'
import Breadcrumbs from '@/components/navigation/Breadcrumbs'
import LiteraryMessage from '@/components/common/LiteraryMessage'
import { FLOWERS } from '@/components/botanical/Flowers'
import { InfoIcon } from '@/components/common/Icons'
import { SERVER_ENABLED } from '@/services/apiClient'

/** Two-column frame shared by sign in and sign up. */
export default function AuthShell({ crumb, title, message, flower, children, footer }) {
  const Flower = FLOWERS.find((f) => f.key === flower).Component
  return (
    <section className="container-garden pt-8 pb-16 md:pb-24">
      <Breadcrumbs items={[{ label: crumb }]} />
      <div className="mt-8 grid items-start gap-10 md:mt-12 lg:grid-cols-[1fr_minmax(0,28rem)] lg:gap-20">
        <div className="max-w-xl lg:pt-6">
          <h1 className="text-5xl md:text-6xl">{title}</h1>
          <LiteraryMessage flower={flower} className="mt-6">
            {message}
          </LiteraryMessage>
          <ul className="mt-8 space-y-3 text-ink-soft">
            <li>Keep a shelf of books you want to read, are reading and have finished.</li>
            <li>Save the lines that stayed with you, and set a goal for the year.</li>
            <li>Write reviews under your own name.</li>
          </ul>
          <div aria-hidden="true" className="mt-10 hidden lg:block">
            <Flower size={150} className="animate-sway-slow origin-bottom opacity-80" />
          </div>
        </div>

        <div className="rounded-card border border-line bg-surface p-6 shadow-soft md:p-8">
          {children}
          <p className="mt-6 flex gap-2.5 rounded-2xl bg-bg-alt p-3.5 text-sm text-ink-soft">
            <InfoIcon size={18} className="mt-0.5 shrink-0" />
            <span>
              {SERVER_ENABLED
                ? 'Your account, journal and reviews are kept on the DAISELLE server, so they follow you to any device. '
                : 'This copy of DAISELLE runs without its server, so your account and journal are kept in this browser only. '}
              <Link to="/privacy" className="underline underline-offset-4">Privacy</Link>
            </span>
          </p>
          {footer && <div className="mt-6 border-t border-line pt-5 text-center text-sm text-ink-soft">{footer}</div>}
        </div>
      </div>
    </section>
  )
}

import { useToastStore } from '@/store/toastStore'
import { Daisy, Lavender, Sunflower, Tulip } from '@/components/botanical/Flowers'
import { CloseIcon } from './Icons'

const TONES = {
  success: { Flower: Daisy, bar: 'var(--sage)' },
  info: { Flower: Lavender, bar: 'var(--lavender)' },
  warning: { Flower: Sunflower, bar: 'var(--sunflower)' },
  error: { Flower: Tulip, bar: 'var(--tulip)' },
}

/** Renders toasts in a polite live region, bottom-right on desktop and bottom-center on mobile. */
export default function ToastViewport() {
  const toasts = useToastStore((s) => s.toasts)
  const dismiss = useToastStore((s) => s.dismiss)

  return (
    <div
      aria-live="polite"
      aria-relevant="additions"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-3 p-4 sm:items-end sm:p-6"
    >
      {toasts.map((t) => {
        const { Flower, bar } = TONES[t.tone] || TONES.info
        return (
          <div
            key={t.id}
            role={t.tone === 'error' ? 'alert' : 'status'}
            className="toast-in pointer-events-auto relative flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-2xl border border-line bg-surface py-3.5 pr-3 pl-4 shadow-lift"
          >
            <span className="absolute inset-y-0 left-0 w-1" style={{ background: bar }} aria-hidden="true" />
            <Flower size={28} className="mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-medium text-ink">{t.title}</p>
              {t.message && <p className="mt-0.5 text-sm text-ink-soft">{t.message}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss notification"
              className="grid size-8 shrink-0 place-items-center rounded-full text-ink-faint transition hover:bg-primary-wash hover:text-heading"
            >
              <CloseIcon size={16} />
            </button>
          </div>
        )
      })}
    </div>
  )
}

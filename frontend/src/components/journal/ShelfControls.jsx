import { HeartIcon, BookmarkIcon } from '@/components/common/Icons'
import { STATUSES, useShelfStore } from '@/store/shelfStore'
import { toast } from '@/store/toastStore'
import { cx } from '@/utils/cx'

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'

/** Book page: put the book on a shelf, choose which one, and mark it a favorite. */
export default function ShelfControls({ book }) {
  const entry = useShelfStore((s) => s.saved[book.id])
  const favorite = useShelfStore((s) => Boolean(s.favorites[book.id]))
  const toggleSaved = useShelfStore((s) => s.toggleSaved)
  const setStatus = useShelfStore((s) => s.setStatus)
  const toggleFavorite = useShelfStore((s) => s.toggleFavorite)

  return (
    <>
      {entry ? (
        <div className="inline-flex h-12 items-center gap-1 rounded-full bg-primary pl-4 text-primary-ink shadow-soft">
          <BookmarkIcon size={18} filled />
          <label htmlFor="shelf-status" className="sr-only">Shelf</label>
          <select
            id="shelf-status"
            value={entry.status}
            onChange={(e) => {
              setStatus(book, e.target.value)
              toast.success(`Moved to ${STATUSES.find((s) => s.value === e.target.value).label}`, book.title)
            }}
            className={cx('h-12 cursor-pointer appearance-none rounded-full bg-transparent pr-3 pl-1 font-medium', focus)}
          >
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value} className="bg-surface text-ink">
                {s.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              toggleSaved(book)
              toast.info('Removed from your shelf', book.title)
            }}
            aria-label={`Remove ${book.title} from your shelf`}
            className={cx('mr-1 grid size-10 place-items-center rounded-full text-lg transition hover:bg-black/10', focus)}
          >
            ×
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => {
            toggleSaved(book)
            toast.success('Saved to Want to read', book.title)
          }}
          className={cx(
            'inline-flex h-12 items-center gap-2 rounded-full bg-primary px-5 font-medium text-primary-ink shadow-soft transition duration-300 ease-petal hover:-translate-y-0.5 hover:bg-primary-hover',
            focus,
          )}
        >
          <BookmarkIcon size={18} /> Save to shelf
        </button>
      )}
      <button
        type="button"
        aria-pressed={favorite}
        onClick={() => {
          const now = toggleFavorite(book)
          toast[now ? 'success' : 'info'](now ? 'Added to favorites' : 'Removed from favorites', book.title)
        }}
        className={cx(
          'inline-flex h-12 items-center gap-2 rounded-full border px-5 font-medium transition hover:-translate-y-0.5',
          favorite ? 'border-transparent bg-tulip/70 text-charcoal' : 'border-line-strong text-heading hover:bg-primary-wash',
          focus,
        )}
      >
        <HeartIcon size={18} filled={favorite} /> {favorite ? 'Favorite' : 'Add to favorites'}
      </button>
    </>
  )
}

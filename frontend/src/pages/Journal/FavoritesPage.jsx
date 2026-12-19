import { useMemo, useState } from 'react'
import PageHeader from '@/components/common/PageHeader'
import Button from '@/components/common/Button'
import SortSelect from '@/components/common/SortSelect'
import { EmptyState } from '@/components/common/States'
import { HeartIcon } from '@/components/common/Icons'
import { Tulip } from '@/components/botanical/Flowers'
import BookCard from '@/components/books/BookCard'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useShelfStore } from '@/store/shelfStore'
import { toast } from '@/store/toastStore'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'

const SORTS = [
  { value: 'recent', label: 'Recently added' },
  { value: 'title', label: 'Title' },
  { value: 'author', label: 'Author' },
]

/** /favorites */
export default function FavoritesPage() {
  useDocumentTitle('Favorites')
  const favorites = useShelfStore((s) => s.favorites)
  const toggleFavorite = useShelfStore((s) => s.toggleFavorite)
  const [sort, setSort] = useState('recent')

  const list = useMemo(() => {
    const all = Object.values(favorites)
    if (sort === 'title') return all.sort((a, b) => a.title.localeCompare(b.title))
    if (sort === 'author') return all.sort((a, b) => (a.authors[0] || '~').localeCompare(b.authors[0] || '~'))
    return all.sort((a, b) => b.addedAt.localeCompare(a.addedAt))
  }, [favorites, sort])

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Reading Journal', to: '/journal' }, { label: 'Favorites' }]}
        eyebrow="Your garden"
        title="Favorites"
        intro="The books you’ve marked with a heart."
        message={PAGE_MESSAGES.favorites}
        flower="tulip"
      />
      <section aria-labelledby="fav-title" className="container-garden py-12 md:py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 id="fav-title" className="text-3xl">{list.length ? `${list.length} ${list.length === 1 ? 'book' : 'books'}` : 'Your favorites'}</h2>
          {list.length > 1 && <SortSelect value={sort} onChange={setSort} options={SORTS} />}
        </div>
        {list.length ? (
          <ul className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
            {list.map((b) => (
              <li key={b.id} className="flex flex-col">
                <BookCard book={b} showRating={false} />
                <button
                  type="button"
                  onClick={() => {
                    toggleFavorite(b)
                    toast.info('Removed from favorites', b.title)
                  }}
                  className="mt-2 inline-flex items-center gap-1.5 self-start rounded-full py-1 text-xs font-medium text-ink-soft transition hover:text-heading"
                >
                  <HeartIcon size={14} filled /> Remove<span className="sr-only"> {b.title} from favorites</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            flower={Tulip}
            title="No favorites yet"
            message="Tap “Add to favorites” on a book page to keep it here."
            action={<Button to="/discover" variant="secondary">Find a book</Button>}
          />
        )}
      </section>
    </>
  )
}

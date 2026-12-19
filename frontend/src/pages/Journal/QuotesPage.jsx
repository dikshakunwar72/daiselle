import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import PageHeader from '@/components/common/PageHeader'
import Button from '@/components/common/Button'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import { EmptyState } from '@/components/common/States'
import { Tulip } from '@/components/botanical/Flowers'
import Field, { inputClass } from '@/components/forms/Field'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useJournalStore } from '@/store/journalStore'
import { useShelfStore } from '@/store/shelfStore'
import { toast } from '@/store/toastStore'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import { formatDate } from '@/utils/format'

const EMPTY = { text: '', bookTitle: '', author: '', page: '', note: '' }
const MAX = 1200

function QuoteForm({ onSaved }) {
  const addQuote = useJournalStore((s) => s.addQuote)
  const saved = useShelfStore((s) => s.saved)
  const shelf = useMemo(() => Object.values(saved).sort((a, b) => a.title.localeCompare(b.title)), [saved])
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')

  const set = (k) => (e) => {
    const value = e.target.value
    const next = { ...form, [k]: value }
    // picking a title from the shelf fills in its author
    if (k === 'bookTitle') {
      const match = shelf.find((b) => b.title === value)
      if (match && !form.author) next.author = match.authors[0] || ''
    }
    setForm(next)
  }

  const submit = (e) => {
    e.preventDefault()
    if (!form.text.trim()) return setError('Write the line you want to keep.')
    const match = shelf.find((b) => b.title === form.bookTitle.trim())
    addQuote({
      text: form.text.trim(),
      bookTitle: form.bookTitle.trim(),
      author: form.author.trim(),
      bookId: match?.id || null,
      page: form.page.trim(),
      note: form.note.trim(),
    })
    setForm(EMPTY)
    setError('')
    toast.success('Quote saved')
    onSaved?.()
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-card border border-line bg-surface p-6 md:p-7">
      <h2 className="text-2xl">Save a quote</h2>
      <div className="mt-5 space-y-4">
        <Field label="The quote" error={error}>
          {(p) => (
            <textarea {...p} rows={4} maxLength={MAX} value={form.text} onChange={set('text')} className={`${p.className} resize-y font-literary text-lg`} />
          )}
        </Field>
        <div className="grid gap-4">
          <Field label="Book" optional hint={shelf.length ? 'Pick from your shelf or type any title.' : undefined}>
            {(p) => <input {...p} list="shelf-titles" value={form.bookTitle} onChange={set('bookTitle')} />}
          </Field>
          <Field label="Author" optional>
            {(p) => <input {...p} value={form.author} onChange={set('author')} />}
          </Field>
        </div>
        <div className="grid grid-cols-[7.5rem_1fr] gap-4">
          <Field label="Page" optional>
            {(p) => <input {...p} inputMode="numeric" maxLength={8} value={form.page} onChange={set('page')} />}
          </Field>
          <Field label="Your note" optional>
            {(p) => <input {...p} maxLength={200} value={form.note} onChange={set('note')} placeholder="Why it stayed" />}
          </Field>
        </div>
        <datalist id="shelf-titles">
          {shelf.map((b) => (
            <option key={b.id} value={b.title} />
          ))}
        </datalist>
      </div>
      <Button type="submit" className="mt-6">Save quote</Button>
    </form>
  )
}

function QuoteItem({ quote, onDelete }) {
  const copy = async () => {
    const line = `“${quote.text}”${quote.author ? ` — ${quote.author}` : ''}${quote.bookTitle ? `, ${quote.bookTitle}` : ''}`
    try {
      await navigator.clipboard.writeText(line)
      toast.success('Quote copied')
    } catch {
      toast.error('Couldn’t copy the quote')
    }
  }
  return (
    <li className="break-inside-avoid pb-5">
      <figure className="rounded-card border border-line bg-surface p-6">
        <blockquote className="font-literary text-2xl leading-snug text-heading">“{quote.text}”</blockquote>
        <figcaption className="mt-3 text-sm text-ink-soft">
          {quote.author && <span className="font-medium text-ink">{quote.author}</span>}
          {quote.author && quote.bookTitle && ', '}
          {quote.bookTitle &&
            (quote.bookId ? (
              <Link to={`/books/${quote.bookId}`} className="italic underline decoration-line-strong underline-offset-4 hover:decoration-primary">
                {quote.bookTitle}
              </Link>
            ) : (
              <cite>{quote.bookTitle}</cite>
            ))}
          {quote.page && <span className="text-ink-faint"> · p. {quote.page}</span>}
        </figcaption>
        {quote.note && <p className="mt-3 border-l-2 border-line-strong pl-3 text-sm text-ink-soft">{quote.note}</p>}
        <div className="mt-4 flex items-center gap-1 text-xs text-ink-faint">
          <span className="mr-auto">Saved {formatDate(quote.createdAt)}</span>
          <Button size="sm" variant="ghost" onClick={copy}>Copy</Button>
          <Button size="sm" variant="ghost" onClick={() => onDelete(quote)}>Delete</Button>
        </div>
      </figure>
    </li>
  )
}

/** /journal/quotes */
export default function QuotesPage() {
  useDocumentTitle('Saved quotes')
  const quotes = useJournalStore((s) => s.quotes)
  const removeQuote = useJournalStore((s) => s.removeQuote)
  const [query, setQuery] = useState('')
  const [deleting, setDeleting] = useState(null)

  const q = query.trim().toLowerCase()
  const shown = q ? quotes.filter((x) => [x.text, x.bookTitle, x.author, x.note].some((v) => v?.toLowerCase().includes(q))) : quotes

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Reading Journal', to: '/journal' }, { label: 'Saved quotes' }]}
        eyebrow="Reading Journal"
        title="Saved Quotes"
        intro="The lines you underlined, kept in your own words and order."
        message={PAGE_MESSAGES.quotes}
        flower="tulip"
      />
      <div className="container-garden grid items-start gap-10 py-12 lg:grid-cols-[24rem_1fr]">
        <div className="lg:sticky lg:top-28">
          <QuoteForm />
        </div>
        <section aria-labelledby="quotes-title" className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="quotes-title" className="text-3xl">
              {quotes.length ? `Your quotes (${quotes.length})` : 'Your quotes'}
            </h2>
            {quotes.length > 3 && (
              <div>
                <label htmlFor="quote-search" className="sr-only">Search your quotes</label>
                <input
                  id="quote-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search your quotes"
                  className={`${inputClass} !rounded-full !py-2`}
                />
              </div>
            )}
          </div>
          {shown.length ? (
            <ul className={`mt-6 columns-1 gap-5 ${shown.length > 1 ? 'xl:columns-2' : 'max-w-2xl'}`}>
              {shown.map((x) => (
                <QuoteItem key={x.id} quote={x} onDelete={setDeleting} />
              ))}
            </ul>
          ) : (
            <EmptyState
              flower={Tulip}
              title={quotes.length ? 'No quote matches' : 'No quotes yet'}
              message={quotes.length ? 'Try a word from the quote, the book or the author.' : 'Copy in a line that stayed with you, and it will live here.'}
            />
          )}
        </section>
      </div>
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          removeQuote(deleting.id)
          setDeleting(null)
          toast.info('Quote deleted')
        }}
        title="Delete this quote?"
        message={deleting ? `“${deleting.text.slice(0, 120)}${deleting.text.length > 120 ? '…' : ''}”` : ''}
        confirmLabel="Delete quote"
        tone="danger"
      />
    </>
  )
}

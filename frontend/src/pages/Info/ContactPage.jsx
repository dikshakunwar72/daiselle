import { useState } from 'react'
import PageHeader from '@/components/common/PageHeader'
import Button from '@/components/common/Button'
import { ExternalIcon, GithubIcon } from '@/components/common/Icons'
import { Daisy, Lavender } from '@/components/botanical/Flowers'
import Field from '@/components/forms/Field'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import { PROJECT_REPO } from '@/utils/navigation'

const TOPICS = [
  { value: 'bug', label: 'Something isn’t working', prefix: 'Bug' },
  { value: 'idea', label: 'An idea for DAISELLE', prefix: 'Idea' },
  { value: 'other', label: 'Something else', prefix: 'Note' },
]

function SourceCard({ flower: Flower, title, children, href, cta }) {
  return (
    <article className="flex flex-col rounded-card border border-line bg-surface p-6">
      <Flower size={44} />
      <h2 className="mt-4 text-2xl">{title}</h2>
      <p className="mt-2 flex-1 text-ink-soft">{children}</p>
      <Button href={href} variant="secondary" size="sm" className="mt-5 self-start">
        {cta} <ExternalIcon size={14} />
        <span className="sr-only">(opens in a new tab)</span>
      </Button>
    </article>
  )
}

/** Builds a GitHub issue from the form; nothing is sent until the reader confirms on GitHub. */
function IssueForm() {
  const [form, setForm] = useState({ topic: 'bug', title: '', details: '', page: '' })
  const [errors, setErrors] = useState({})
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    const found = {}
    if (!form.title.trim()) found.title = 'Give it a short title.'
    if (form.details.trim().length < 10) found.details = 'Tell us a little more, at least a sentence.'
    setErrors(found)
    if (Object.keys(found).length) return
    const topic = TOPICS.find((t) => t.value === form.topic)
    const body = [form.details.trim(), form.page.trim() && `\nPage: ${form.page.trim()}`].filter(Boolean).join('\n')
    const url = `${PROJECT_REPO}/issues/new?title=${encodeURIComponent(`${topic.prefix}: ${form.title.trim()}`)}&body=${encodeURIComponent(body)}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-card border border-line bg-surface p-6 md:p-8">
      <div className="flex items-center gap-3">
        <GithubIcon size={22} />
        <h2 className="text-3xl">Write to the team</h2>
      </div>
      <p className="mt-2 text-ink-soft">
        Messages go to DAISELLE’s public page on GitHub, where the work happens. You’ll check your message there before
        posting it. It needs a free GitHub account, and other people can read it, so please don’t include anything private.
      </p>
      <div className="mt-6 space-y-5">
        <Field label="What is it about?">
          {(p) => (
            <select {...p} value={form.topic} onChange={set('topic')}>
              {TOPICS.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          )}
        </Field>
        <Field label="Title" error={errors.title}>
          {(p) => <input {...p} maxLength={120} value={form.title} onChange={set('title')} placeholder="The covers don’t load on my phone" />}
        </Field>
        <Field label="Details" error={errors.details}>
          {(p) => <textarea {...p} rows={6} maxLength={4000} value={form.details} onChange={set('details')} className={`${p.className} resize-y`} />}
        </Field>
        <Field label="Page address" optional hint="Paste the link of the page you mean, if there is one.">
          {(p) => <input {...p} type="url" value={form.page} onChange={set('page')} />}
        </Field>
      </div>
      <Button type="submit" className="mt-7">
        Continue on GitHub <ExternalIcon size={15} />
      </Button>
    </form>
  )
}

/** /contact */
export default function ContactPage() {
  useDocumentTitle('Contact')
  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Contact' }]}
        eyebrow="Say hello"
        title="Contact"
        intro="Found a mistake, a bug or a better idea? Here’s the quickest way to each fix."
        message={PAGE_MESSAGES.contact}
        flower="lily"
      />
      <div className="container-garden grid items-start gap-8 py-12 md:py-16 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
        <div className="grid gap-5">
          <SourceCard flower={Daisy} title="A book’s details are wrong" href="https://openlibrary.org/help/faq/editing" cta="How to edit Open Library">
            Book titles, authors, covers and descriptions come from Open Library, which anyone can correct. Use the
            “Open Library” button on the book’s page, sign in there and edit it. DAISELLE shows the fix soon after.
          </SourceCard>
          <SourceCard flower={Lavender} title="A film or character is wrong" href="https://www.wikidata.org/wiki/Help:Editing" cta="How to edit Wikidata">
            Films, series, cast and fictional characters come from Wikidata, which is also edited by volunteers. Each film
            and character page links to its Wikidata entry.
          </SourceCard>
        </div>
        <IssueForm />
      </div>
    </>
  )
}

import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import PageHeader from '@/components/common/PageHeader'
import Button from '@/components/common/Button'
import { EmptyState } from '@/components/common/States'
import { Sunflower } from '@/components/botanical/Flowers'
import BookCover from '@/components/books/BookCover'
import ProgressBar from '@/components/journal/ProgressBar'
import { finishedIn, yearOf } from '@/components/journal/journalData'
import { inputClass } from '@/components/forms/Field'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { coverUrl } from '@/services/openLibrary'
import { useJournalStore } from '@/store/journalStore'
import { useShelfStore } from '@/store/shelfStore'
import { toast } from '@/store/toastStore'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import { formatDate, plural } from '@/utils/format'

const YEAR = new Date().getFullYear()
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Where the reader would be if they read at an even pace through the year. */
function pace(goal, done) {
  const start = new Date(YEAR, 0, 1)
  const end = new Date(YEAR + 1, 0, 1)
  const expected = (goal * (Date.now() - start)) / (end - start)
  const diff = Math.round(done - expected)
  if (done >= goal) return 'Goal reached. Every book from here is a bonus.'
  if (diff >= 1) return `${plural(diff, 'book')} ahead of an even pace.`
  if (diff <= -1) return `${plural(-diff, 'book')} behind an even pace. There’s still time.`
  return 'Right on pace.'
}

function GoalForm({ goal }) {
  const setGoal = useJournalStore((s) => s.setGoal)
  const [value, setValue] = useState(goal ? String(goal) : '')
  const n = parseInt(value, 10)
  const valid = n > 0 && n <= 1000
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (!valid) return
        setGoal(YEAR, n)
        toast.success(`Goal set: ${plural(n, 'book')} in ${YEAR}`)
      }}
    >
      <label className="flex flex-col gap-1.5 text-sm font-medium text-heading">
        Books to read in {YEAR}
        <input inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value.replace(/\D/g, '').slice(0, 4))} className={`${inputClass} w-36`} />
      </label>
      <Button type="submit" disabled={!valid || n === goal}>{goal ? 'Update goal' : 'Set goal'}</Button>
      {goal && (
        <Button
          variant="ghost"
          onClick={() => {
            setGoal(YEAR, 0)
            setValue('')
            toast.info(`Goal for ${YEAR} cleared`)
          }}
        >
          Clear goal
        </Button>
      )}
    </form>
  )
}

/** Books finished per month this year: one hue, labelled counts, table for screen readers. */
function MonthChart({ books }) {
  const counts = MONTHS.map((_, m) => books.filter((b) => new Date(b.finishedAt).getMonth() === m).length)
  const max = Math.max(1, ...counts)
  const thisMonth = new Date().getMonth()
  return (
    <figure>
      <figcaption className="font-sans text-sm font-semibold text-ink-soft">Finished each month in {YEAR}</figcaption>
      <div aria-hidden="true" className="mt-5 grid h-40 grid-cols-12 items-end gap-1.5 border-b border-line sm:gap-3">
        {counts.map((c, m) => (
          <div key={m} className="flex h-full flex-col items-center justify-end gap-1" title={`${MONTHS[m]}: ${plural(c, 'book')}`}>
            {c > 0 && <span className="text-xs font-medium text-ink-soft tabular-nums">{c}</span>}
            <div
              className="w-full max-w-9 rounded-t-[4px] bg-[var(--chart-bar)]"
              style={{ height: `${(c / max) * 85}%`, minHeight: c ? 4 : 0 }}
            />
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="mt-2 grid grid-cols-12 gap-1.5 text-center text-[0.7rem] text-ink-faint sm:gap-3">
        {MONTHS.map((m, i) => (
          <span key={m} className={i === thisMonth ? 'font-semibold text-heading' : undefined}>{m}</span>
        ))}
      </div>
      <table className="sr-only">
        <caption>Books finished each month in {YEAR}</caption>
        <tbody>
          {MONTHS.map((m, i) => (
            <tr key={m}>
              <th scope="row">{m}</th>
              <td>{counts[i]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

/** /journal/goals */
export default function GoalsPage() {
  useDocumentTitle('Reading goals')
  const saved = useShelfStore((s) => s.saved)
  const goals = useJournalStore((s) => s.goals)
  const entries = useMemo(() => Object.values(saved), [saved])
  const thisYear = finishedIn(entries, YEAR).sort((a, b) => b.finishedAt.localeCompare(a.finishedAt))
  const goal = goals[YEAR]
  const done = thisYear.length

  const pastYears = [...new Set([...entries.filter((e) => e.status === 'finished').map((e) => yearOf(e.finishedAt)), ...Object.keys(goals).map(Number)])]
    .filter((y) => y && y < YEAR)
    .sort((a, b) => b - a)

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Reading Journal', to: '/journal' }, { label: 'Goals' }]}
        eyebrow="Reading Journal"
        title="Reading Goals"
        intro="Choose how many books you’d like to read this year. Finished books count automatically."
        message={PAGE_MESSAGES.goals}
        flower="sunflower"
      />

      <section aria-labelledby="goal-now" className="container-garden grid gap-8 py-12 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
        <div className="relative overflow-hidden rounded-card border border-line bg-surface p-6 md:p-8">
          <Sunflower size={110} className="pointer-events-none absolute -top-6 -right-6 opacity-40" />
          <h2 id="goal-now" className="text-3xl">{YEAR}</h2>
          {goal ? (
            <>
              <p className="mt-4 font-display text-6xl font-semibold text-heading tabular-nums">
                {done}
                <span className="text-3xl text-ink-faint"> / {goal}</span>
              </p>
              <ProgressBar value={done} max={goal} label={`${done} of ${goal} books read in ${YEAR}`} className="mt-4 h-3 max-w-md" />
              <p className="mt-3 font-literary text-lg text-ink-soft">{pace(goal, done)}</p>
            </>
          ) : (
            <p className="mt-3 text-ink-soft">
              {done ? `You’ve finished ${plural(done, 'book')} so far this year. ` : ''}Set a number to start tracking.
            </p>
          )}
          <div className="relative mt-7">
            <GoalForm key={goal || 0} goal={goal} />
          </div>
        </div>
        <div className="rounded-card border border-line bg-surface p-6 md:p-8">
          <MonthChart books={thisYear} />
          <p className="mt-4 text-xs text-ink-faint">
            Based on the “Finished on” dates in your journal. You can change a date on the{' '}
            <Link to="/journal" className="underline underline-offset-4">Finished shelf</Link>.
          </p>
        </div>
      </section>

      <section aria-labelledby="finished-title" className="container-garden pb-12">
        <h2 id="finished-title" className="text-3xl">Finished in {YEAR}</h2>
        {thisYear.length ? (
          <ul className="mt-6 grid grid-cols-3 gap-5 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
            {thisYear.map((b) => (
              <li key={b.id}>
                <Link to={`/books/${b.id}`} className="group block">
                  <BookCover src={coverUrl({ coverId: b.coverId }, 'M')} title={b.title} author={b.authors[0]} compact className="transition group-hover:-translate-y-1" />
                  <p className="mt-2 line-clamp-2 text-sm font-medium text-heading">{b.title}</p>
                  <p className="text-xs text-ink-faint">{formatDate(b.finishedAt, { day: 'numeric', month: 'short' })}</p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            flower={Sunflower}
            title="No finished books yet"
            message="When you mark a book as Finished, it lands here."
            action={<Button to="/journal" variant="secondary">Open your shelves</Button>}
            className="!py-10"
          />
        )}
      </section>

      {pastYears.length > 0 && (
        <section aria-labelledby="past-title" className="container-garden pb-16">
          <h2 id="past-title" className="text-3xl">Earlier years</h2>
          <ul className="mt-5 divide-y divide-line rounded-card border border-line bg-surface">
            {pastYears.map((y) => {
              const n = finishedIn(entries, y).length
              return (
                <li key={y} className="flex flex-wrap items-center gap-x-6 gap-y-2 p-4">
                  <span className="w-16 font-display text-2xl font-semibold text-heading">{y}</span>
                  <span className="text-ink-soft">
                    {plural(n, 'book')} finished{goals[y] ? ` of a goal of ${goals[y]}` : ''}
                  </span>
                  {goals[y] && <ProgressBar value={n} max={goals[y]} label={`${n} of ${goals[y]} in ${y}`} className="min-w-32 flex-1" />}
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </>
  )
}

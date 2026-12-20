import { useState } from 'react'
import Button from '@/components/common/Button'
import { Modal } from '@/components/common/Dialog'
import { inputClass } from '@/components/forms/Field'
import { toFriendlyError } from '@/services/apiClient'
import { toast } from '@/store/toastStore'
import { REPORT_REASONS, reportReview } from './useReviews'

/** "Report" on another reader's review: pick a reason, add a note, send it to the admins. */
export default function ReportReview({ review }) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)

  const close = () => {
    setOpen(false)
    setError('')
  }
  const send = async () => {
    if (!reason) return setError('Choose a reason.')
    setBusy(true)
    try {
      await reportReview(review, { reason, note })
      setSent(true)
      close()
      toast.success('Report sent', 'Thank you. A DAISELLE admin will take a look.')
    } catch (err) {
      setError(toFriendlyError(err) || 'The report wasn’t sent. Please try again.')
    }
    setBusy(false)
  }

  if (sent) return <span className="self-center text-sm text-ink-faint">Reported</span>
  return (
    <>
      <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
        Report
      </Button>
      <Modal
        open={open}
        onClose={close}
        title="Report this review"
        footer={
          <>
            <Button variant="ghost" onClick={close} disabled={busy}>Cancel</Button>
            <Button onClick={send} disabled={busy}>{busy ? 'Sending…' : 'Send report'}</Button>
          </>
        }
      >
        <fieldset>
          <legend className="text-ink-soft">What’s wrong with {review.userName}’s review?</legend>
          <div className="mt-3 space-y-2">
            {REPORT_REASONS.map(([value, label]) => (
              <label key={value} className="flex cursor-pointer items-center gap-3 rounded-xl border border-line px-3.5 py-2.5 text-ink has-[:checked]:border-primary has-[:checked]:bg-primary-wash">
                <input type="radio" name="report-reason" value={value} checked={reason === value} onChange={() => (setReason(value), setError(''))} className="size-4 accent-[var(--primary)]" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        {error && <p role="alert" className="mt-2 text-sm text-[#9f505e] dark:text-tulip">{error}</p>}
        <label htmlFor="report-note" className="mt-4 block text-sm font-medium text-heading">
          Anything to add? <span className="font-normal text-ink-faint">(optional)</span>
        </label>
        <textarea id="report-note" rows={3} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} className={`${inputClass} mt-1.5 resize-y`} />
        <p className="mt-3 text-xs text-ink-faint">The reader isn’t told who reported them. A review reported by three readers is hidden until an admin looks at it.</p>
      </Modal>
    </>
  )
}

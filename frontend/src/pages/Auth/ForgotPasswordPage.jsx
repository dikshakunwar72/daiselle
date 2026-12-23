import { useState } from 'react'
import { Link, Navigate } from 'react-router'
import Button from '@/components/common/Button'
import Field from '@/components/forms/Field'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { api, SERVER_ENABLED, toFriendlyError } from '@/services/apiClient'
import { EMAIL_PATTERN } from '@/services/auth'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import AuthShell from './AuthShell'

/** /forgot-password: asks the server to email a reset link. */
export default function ForgotPasswordPage() {
  useDocumentTitle('Forgot your password')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [failure, setFailure] = useState('')
  const [sentTo, setSentTo] = useState(null)
  const [busy, setBusy] = useState(false)

  // without the server there is no email to send: accounts live in this browser only
  if (!SERVER_ENABLED) return <Navigate to="/login" replace />

  const submit = async (e) => {
    e.preventDefault()
    setFailure('')
    if (!EMAIL_PATTERN.test(email.trim())) return setError('Enter the email you joined with.')
    setError('')
    setBusy(true)
    try {
      await api.post('/auth/password/forgot/', { email: email.trim() }, { skipAuth: true })
      setSentTo(email.trim())
    } catch (err) {
      // 503: email isn't set up on this server, and it says so in its own words
      setFailure(err.response?.status === 503 && err.response.data?.detail ? err.response.data.detail : toFriendlyError(err))
    }
    setBusy(false)
  }

  return (
    <AuthShell
      crumb="Forgot your password"
      title="Find your way back"
      message={PAGE_MESSAGES.forgot}
      flower="lily"
      footer={
        <>
          Remembered it?{' '}
          <Link to="/login" className="font-semibold text-heading underline underline-offset-4">
            Sign in
          </Link>
        </>
      }
    >
      <h2 className="text-3xl">Reset your password</h2>
      {sentTo ? (
        <div role="status" className="mt-6 space-y-4 text-ink-soft">
          <p>
            If <strong className="font-medium text-heading">{sentTo}</strong> has a DAISELLE account, an email with a link to
            choose a new password is on its way.
          </p>
          <p>The link works for one hour, and only once. Check your spam folder if it doesn’t arrive in a few minutes.</p>
          <Button variant="secondary" onClick={() => setSentTo(null)}>
            Use a different email
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="mt-6 space-y-5">
          <p className="text-ink-soft">Enter the email you joined with, and we’ll send you a link to choose a new password.</p>
          {failure && (
            <p role="alert" className="rounded-2xl bg-tulip/30 p-3.5 text-sm text-heading">
              {failure}
            </p>
          )}
          <Field label="Email" error={error}>
            {(p) => <input {...p} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />}
          </Field>
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy ? 'Sending…' : 'Send reset link'}
          </Button>
        </form>
      )}
    </AuthShell>
  )
}

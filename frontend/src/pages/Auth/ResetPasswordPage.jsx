import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import Button from '@/components/common/Button'
import Field, { PasswordInput } from '@/components/forms/Field'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { api, SERVER_ENABLED } from '@/services/apiClient'
import { validateNewPassword } from '@/services/auth'
import { useAuthStore } from '@/store/authStore'
import { toast } from '@/store/toastStore'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import AuthShell from './AuthShell'
import { describeAuthError } from './authRedirect'

/** /reset-password?uid=…&token=… : the page the reset email links to. */
export default function ResetPasswordPage() {
  useDocumentTitle('Choose a new password')
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const uid = params.get('uid') || ''
  const token = params.get('token') || ''
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)

  if (!SERVER_ENABLED) return <Navigate to="/login" replace />
  const broken = !uid || !token

  const submit = async (e) => {
    e.preventDefault()
    const found = validateNewPassword(form)
    setErrors(found)
    setFailure('')
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      await api.post('/auth/password/reset/', { uid, token, password: form.password }, { skipAuth: true })
      // the reset signed this account out everywhere, this browser included
      if (useAuthStore.getState().user) useAuthStore.getState().logout()
      toast.success('Password changed', 'Sign in with your new password.')
      navigate('/login', { replace: true })
    } catch (err) {
      const { fields, failure: message } = describeAuthError(err, 'password')
      setErrors(fields)
      setFailure(message)
      setBusy(false)
    }
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  return (
    <AuthShell crumb="Choose a new password" title="A new key" message={PAGE_MESSAGES.reset} flower="tulip">
      <h2 className="text-3xl">Choose a new password</h2>
      {broken ? (
        <div className="mt-6 space-y-4 text-ink-soft">
          <p>This link is missing part of its address. Open the link from the email again, or ask for a new one.</p>
          <Button to="/forgot-password" variant="secondary">
            Ask for a new link
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="mt-6 space-y-5">
          {failure && (
            <div role="alert" className="rounded-2xl bg-tulip/30 p-3.5 text-sm text-heading">
              {failure}{' '}
              <Link to="/forgot-password" className="font-medium underline underline-offset-4">
                Ask for a new link
              </Link>
            </div>
          )}
          <Field label="New password" hint="At least 8 characters, with a letter and a number." error={errors.password}>
            {(p) => <PasswordInput {...p} autoComplete="new-password" value={form.password} onChange={set('password')} />}
          </Field>
          <Field label="Confirm new password" error={errors.confirm}>
            {(p) => <PasswordInput {...p} autoComplete="new-password" value={form.confirm} onChange={set('confirm')} />}
          </Field>
          <p className="text-sm text-ink-faint">Changing it signs your account out on every device.</p>
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy ? 'Saving…' : 'Save new password'}
          </Button>
        </form>
      )}
    </AuthShell>
  )
}

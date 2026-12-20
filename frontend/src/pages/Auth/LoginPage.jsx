import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import Button from '@/components/common/Button'
import Field, { PasswordInput } from '@/components/forms/Field'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { EMAIL_PATTERN } from '@/services/auth'
import { SERVER_ENABLED } from '@/services/apiClient'
import { useAuthStore } from '@/store/authStore'
import { toast } from '@/store/toastStore'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import AuthShell from './AuthShell'
import { describeAuthError, safeNext } from './authRedirect'

/** /login */
export default function LoginPage() {
  useDocumentTitle('Sign in')
  const [params] = useSearchParams()
  const next = safeNext(params)
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const login = useAuthStore((s) => s.login)
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)

  if (user && !busy) return <Navigate to={next} replace />

  const submit = async (e) => {
    e.preventDefault()
    const found = {}
    if (!EMAIL_PATTERN.test(form.email.trim())) found.email = 'Enter the email you joined with.'
    if (!form.password) found.password = 'Enter your password.'
    setErrors(found)
    setFailure('')
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      const u = await login(form)
      toast.success(`Welcome back, ${u.name}`)
      navigate(next, { replace: true })
    } catch (err) {
      const { fields, failure } = describeAuthError(err)
      setErrors(fields)
      setFailure(failure)
      setBusy(false)
    }
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  return (
    <AuthShell
      crumb="Sign in"
      title="Welcome back"
      message={PAGE_MESSAGES.login}
      flower="daisy"
      footer={
        <>
          New to DAISELLE?{' '}
          <Link to={`/register${params.get('next') ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-semibold text-heading underline underline-offset-4">
            Create an account
          </Link>
        </>
      }
    >
      <h2 className="text-3xl">Sign in</h2>
      <form onSubmit={submit} noValidate className="mt-6 space-y-5">
        {failure && (
          <p role="alert" className="rounded-2xl bg-tulip/30 p-3.5 text-sm text-heading">
            {failure}
          </p>
        )}
        <Field label="Email" error={errors.email}>
          {(p) => <input {...p} type="email" autoComplete="email" value={form.email} onChange={set('email')} />}
        </Field>
        <Field label="Password" error={errors.password}>
          {(p) => <PasswordInput {...p} autoComplete="current-password" value={form.password} onChange={set('password')} />}
        </Field>
        {SERVER_ENABLED && (
          <p className="-mt-2 text-right text-sm">
            <Link to="/forgot-password" className="text-ink-soft underline underline-offset-4 hover:text-heading">
              Forgot your password?
            </Link>
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </AuthShell>
  )
}

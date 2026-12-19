import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import Button from '@/components/common/Button'
import Field, { PasswordInput } from '@/components/forms/Field'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { validateRegistration } from '@/services/auth'
import { useAuthStore } from '@/store/authStore'
import { toast } from '@/store/toastStore'
import { PAGE_MESSAGES } from '@/utils/literaryMessages'
import AuthShell from './AuthShell'
import { describeAuthError, safeNext } from './authRedirect'

/** /register */
export default function RegisterPage() {
  useDocumentTitle('Create an account')
  const [params] = useSearchParams()
  const next = safeNext(params)
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const register = useAuthStore((s) => s.register)
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)

  if (user && !busy) return <Navigate to={next} replace />

  const submit = async (e) => {
    e.preventDefault()
    const found = validateRegistration(form)
    setErrors(found)
    setFailure('')
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      const u = await register(form)
      toast.success(`Welcome to DAISELLE, ${u.name}`, 'Your journal is ready.')
      navigate(next, { replace: true })
    } catch (err) {
      const { fields, failure } = describeAuthError(err, 'password')
      setErrors(fields)
      setFailure(failure)
      setBusy(false)
    }
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  return (
    <AuthShell
      crumb="Create an account"
      title="Join DAISELLE"
      message={PAGE_MESSAGES.register}
      flower="sunflower"
      footer={
        <>
          Already have an account?{' '}
          <Link to={`/login${params.get('next') ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-semibold text-heading underline underline-offset-4">
            Sign in
          </Link>
        </>
      }
    >
      <h2 className="text-3xl">Create an account</h2>
      <form onSubmit={submit} noValidate className="mt-6 space-y-5">
        {failure && (
          <p role="alert" className="rounded-2xl bg-tulip/30 p-3.5 text-sm text-heading">
            {failure}
          </p>
        )}
        <Field label="Name" hint="Shown next to your reviews." error={errors.name}>
          {(p) => <input {...p} autoComplete="nickname" maxLength={40} value={form.name} onChange={set('name')} />}
        </Field>
        <Field label="Email" error={errors.email}>
          {(p) => <input {...p} type="email" autoComplete="email" value={form.email} onChange={set('email')} />}
        </Field>
        <Field label="Password" hint="At least 8 characters, with a letter and a number." error={errors.password}>
          {(p) => <PasswordInput {...p} autoComplete="new-password" value={form.password} onChange={set('password')} />}
        </Field>
        <Field label="Confirm password" error={errors.confirm}>
          {(p) => <PasswordInput {...p} autoComplete="new-password" value={form.confirm} onChange={set('confirm')} />}
        </Field>
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? 'Creating your account…' : 'Create account'}
        </Button>
        <p className="text-xs text-ink-faint">
          By creating an account you agree to the <Link to="/terms" className="underline underline-offset-4">Terms of Use</Link>.
        </p>
      </form>
    </AuthShell>
  )
}

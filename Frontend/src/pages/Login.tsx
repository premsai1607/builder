import { useQuery } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/context/AuthContext'
import { wait } from '@/lib/delay'
import { isEmailValid } from '@/lib/validation'

type Mode = 'sign-in' | 'reset'

export function Login() {
  const { user, login, resetPassword } = useAuth()
  const navigate = useNavigate()
  const ready = useQuery({
    queryKey: ['login-shell'],
    queryFn: async () => {
      await wait(320)
      return true
    },
    staleTime: Infinity,
  })
  const [mode, setMode] = useState<Mode>('sign-in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />

  function openReset() {
    setMode('reset')
    setPassword('')
    setConfirm('')
    setError(null)
    setNotice(null)
  }

  function openSignIn() {
    setMode('sign-in')
    setPassword('')
    setConfirm('')
    setError(null)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setPending(true)
    await wait(280)
    if (mode === 'reset') {
      if (!isEmailValid(email)) {
        setPending(false)
        setError('Enter the work email on the account.')
        return
      }
      if (password.length < 8) {
        setPending(false)
        setError('Use at least 8 characters.')
        return
      }
      if (password !== confirm) {
        setPending(false)
        setError('Those passwords do not match.')
        return
      }
      const updated = resetPassword(email, password)
      setPending(false)
      if (!updated) {
        setError('That email is not on file.')
        return
      }
      setPassword('')
      setConfirm('')
      setMode('sign-in')
      setNotice('Password updated. Sign in with the new one.')
      return
    }
    const match = login(email, password)
    setPending(false)
    if (!match) {
      setError('That email or password does not match.')
      return
    }
    navigate('/dashboard')
  }

  if (ready.isPending) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-4">
        <div className="w-full max-w-[420px] space-y-4 rounded-xl border border-border bg-card p-8 shadow-card" aria-hidden>
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </main>
    )
  }

  const reset = mode === 'reset'

  return (
    <main className="grid min-h-screen place-items-center bg-background px-4 py-10">
      <form onSubmit={submit} className="w-full max-w-[420px] rounded-xl border border-border bg-card p-8 shadow-card" noValidate>
        <div className="mb-8 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">BP</span>
          <div>
            <p className="text-sm font-semibold">BuildPro</p>
            <p className="text-xs text-muted-foreground">Construction workspace</p>
          </div>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">{reset ? 'Reset password' : 'Sign in'}</h1>
        <p className="mt-1 mb-6 text-sm text-muted-foreground">
          {reset ? 'Use the work email on the account, then choose a new password.' : 'Use your work email and password.'}
        </p>
        {notice && !reset ? <p className="mb-4 rounded-lg bg-success-soft px-3 py-2 text-sm text-success">{notice}</p> : null}
        <div className="space-y-4">
          <Input
            label="Email"
            name="email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            valid={isEmailValid(email)}
          />
          <Input
            label={reset ? 'New password' : 'Password'}
            name="password"
            secret
            autoComplete={reset ? 'new-password' : 'current-password'}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            valid={password.length >= 8}
          />
          {reset ? (
            <Input
              label="Confirm password"
              name="confirm"
              secret
              autoComplete="new-password"
              required
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              valid={confirm.length >= 8 && confirm === password}
            />
          ) : null}
        </div>
        {error ? (
          <p className="mt-4 text-sm text-danger" role="alert">
            {error}
          </p>
        ) : null}
        {reset ? null : (
          <div className="mt-3 flex justify-end">
            <button type="button" className="text-sm font-medium text-primary-dark hover:underline" onClick={openReset}>
              Forgot password?
            </button>
          </div>
        )}
        <Button className="mt-6 w-full" type="submit" disabled={pending}>
          {pending ? 'Please wait…' : reset ? 'Update password' : 'Sign in'}
        </Button>
        {reset ? (
          <Button className="mt-2 w-full" variant="ghost" type="button" onClick={openSignIn}>
            Back to sign in
          </Button>
        ) : null}
      </form>
    </main>
  )
}

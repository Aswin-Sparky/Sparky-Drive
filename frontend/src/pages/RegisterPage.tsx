import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { BrandLogo } from '@/components/drive/BrandLogo'
import { GoogleLogo } from '@/components/auth/GoogleLogo'
import { Input } from '@/components/ui/input'
import { apiFetch } from '@/lib/api'
import { setAuthSession, type AuthUser } from '@/lib/auth'

type AuthResponse = { accessToken: string; refreshToken: string; user: AuthUser }

export function RegisterPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [registrationOpen, setRegistrationOpen] = useState(true)

  useEffect(() => {
    apiFetch<{ open: boolean }>('/auth/registration', { skipAuth: true })
      .then((data) => setRegistrationOpen(data.open))
      .catch(() => undefined)
  }, [])

  async function continueWithGoogle() {
    setGoogleLoading(true)
    setError('')
    try {
      const data = await apiFetch<{ url: string }>('/auth/google/url', { skipAuth: true })
      window.location.href = data.url
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google register failed')
      setGoogleLoading(false)
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch<AuthResponse>('/auth/register', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({ name, email, password }),
      })
      setAuthSession(data.accessToken, data.refreshToken, data.user)
      navigate('/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Register failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="sd-shell flex min-h-screen flex-col items-center justify-center p-5">
      <Card className="w-full max-w-md p-6 sm:p-7">
        <Link to="/" className="flex items-center gap-3">
          <BrandLogo className="h-10 w-10" />
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">Sparky&apos;s Drive</h1>
              <Zap className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
            </div>
            <p className="text-xs text-[var(--text-secondary)]">Create your Sparky&apos;s Drive account.</p>
          </div>
        </Link>

        <form onSubmit={submit} className="mt-6 grid gap-3.5">
          <label className="grid gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
            Name
            <Input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label className="grid gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
            Email
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="grid gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
            Password
            <Input type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {!registrationOpen ? (
            <p className="rounded-lg border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-400">
              Registration is disabled on this server. Ask the administrator to create your account.
            </p>
          ) : null}
          {error ? (
            <p className="rounded-lg border border-rose-500/25 bg-rose-500/10 p-3 text-xs text-rose-400">{error}</p>
          ) : null}
          <Button disabled={loading || !registrationOpen} className="mt-1 w-full">
            {loading ? 'Creating...' : 'Create Account'}
          </Button>
        </form>

        <div className="mt-4 grid gap-3">
          <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            <span className="h-px flex-1 bg-[var(--border-subtle)]" />
            or
            <span className="h-px flex-1 bg-[var(--border-subtle)]" />
          </div>
          <Button variant="outline" className="w-full" disabled={googleLoading || !registrationOpen} onClick={continueWithGoogle}>
            <GoogleLogo />
            {googleLoading ? 'Redirecting...' : 'Continue with Google and connect Drive'}
          </Button>
        </div>

        <p className="mt-5 text-center text-xs text-[var(--text-secondary)]">
          Already registered?{' '}
          <Link className="font-medium text-[var(--text-primary)] underline underline-offset-4" to="/login">
            Login
          </Link>
        </p>

        <footer className="mt-5 flex items-center justify-center gap-4 border-t border-[var(--border-subtle)] pt-4 text-[11px] text-[var(--text-muted)]">
          <Link className="hover:text-[var(--text-primary)] hover:underline" to="/privacy-policy">
            Privacy Policy
          </Link>
          <span aria-hidden="true">•</span>
          <Link className="hover:text-[var(--text-primary)] hover:underline" to="/terms">
            Terms of Service
          </Link>
        </footer>
      </Card>
    </main>
  )
}

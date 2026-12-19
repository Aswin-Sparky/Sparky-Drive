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
      const data = await apiFetch<AuthResponse>('/auth/register', { method: 'POST', skipAuth: true, body: JSON.stringify({ name, email, password }) })
      setAuthSession(data.accessToken, data.refreshToken, data.user)
      navigate('/all-files')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Register failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-sky-50 via-white to-blue-50 p-5">
      <Card className="w-full max-w-md border-blue-100/80 p-6 sm:p-7">
        <div className="flex items-center gap-3.5">
          <BrandLogo className="h-12 w-12" />
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-950">Sparky&apos;s Drive</h1>
              <Zap className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden="true" />
            </div>
            <p className="text-sm text-slate-500">Create your Sparky&apos;s Drive account.</p>
          </div>
        </div>
        <form onSubmit={submit} className="mt-6 grid gap-4">
          <label className="grid gap-2 text-sm font-semibold">Name<Input value={name} onChange={(e) => setName(e.target.value)} required /></label>
          <label className="grid gap-2 text-sm font-semibold">Email<Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          <label className="grid gap-2 text-sm font-semibold">Password<Input type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
          {!registrationOpen ? <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-700">Registration is disabled on this server. Ask the administrator to create your account.</p> : null}
          {error ? <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</p> : null}
          <Button disabled={loading || !registrationOpen}>{loading ? 'Creating...' : 'Create Account'}</Button>
        </form>
        <div className="mt-4 grid gap-3">
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wide text-slate-400"><span className="h-px flex-1 bg-slate-200" />or<span className="h-px flex-1 bg-slate-200" /></div>
          <Button variant="outline" disabled={googleLoading || !registrationOpen} onClick={continueWithGoogle}><GoogleLogo />{googleLoading ? 'Redirecting...' : 'Continue with Google and connect Drive'}</Button>
        </div>
        <p className="mt-5 text-center text-sm text-slate-500">Already registered? <Link className="font-bold text-blue-600 hover:underline" to="/login">Login</Link></p>
        <footer className="mt-5 flex items-center justify-center gap-4 border-t border-slate-200/70 pt-4 text-xs text-slate-500">
          <Link className="hover:text-blue-600 hover:underline" to="/privacy-policy">Privacy Policy</Link>
          <span aria-hidden="true">•</span>
          <Link className="hover:text-blue-600 hover:underline" to="/terms">Terms of Service</Link>
        </footer>
      </Card>
    </main>
  )
}

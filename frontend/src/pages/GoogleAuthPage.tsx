import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { BrandLogo } from '@/components/drive/BrandLogo'
import { Card } from '@/components/ui/card'
import { apiFetch } from '@/lib/api'
import { setAuthSession, type AuthUser } from '@/lib/auth'

type AuthResponse = { accessToken: string; refreshToken: string; user: AuthUser }

export function GoogleAuthPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [message, setMessage] = useState('Completing Google sign-in...')
  const token = params.get('token')
  const status = params.get('status')
  const reason = params.get('reason')

  useEffect(() => {
    if (reason === 'registration_disabled') {
      setMessage('Registration is disabled on this server. Ask the administrator to create your account first.')
      return
    }
    if (status === 'error' || !token) {
      setMessage('Google sign-in failed. Please try again.')
      return
    }

    apiFetch<AuthResponse>('/auth/google/exchange', { method: 'POST', skipAuth: true, body: JSON.stringify({ token }) })
      .then((data) => {
        setAuthSession(data.accessToken, data.refreshToken, data.user)
        navigate('/dashboard', { replace: true })
      })
      .catch((error) => setMessage(error instanceof Error ? error.message : 'Google sign-in failed. Please try again.'))
  }, [navigate, reason, status, token])

  return (
    <main className="sd-shell flex min-h-screen items-center justify-center p-5">
      <Card className="w-full max-w-sm p-6 text-center">
        <BrandLogo className="mx-auto h-11 w-11" />
        <h1 className="mt-4 text-base font-semibold text-[var(--text-primary)]">Google Sign-in</h1>
        <p className="mt-1.5 text-xs text-[var(--text-secondary)]">{message}</p>
      </Card>
    </main>
  )
}

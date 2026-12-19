import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CheckCircle, XCircle } from 'lucide-react'
import { Card } from '@/components/ui/card'

export function GoogleConnectedPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const status = params.get('status') ?? 'success'
  const ok = status === 'success'

  useEffect(() => {
    window.opener?.postMessage({ type: 'GOOGLE_CONNECTED', status }, window.location.origin)
    const timer = window.setTimeout(() => {
      if (window.opener) window.close()
      else navigate('/settings')
    }, 800)
    return () => window.clearTimeout(timer)
  }, [navigate, status])

  return (
    <main className="sd-shell flex min-h-screen items-center justify-center p-5">
      <Card className="w-full max-w-sm p-6 text-center">
        {ok ? <CheckCircle className="mx-auto h-9 w-9 text-emerald-400" /> : <XCircle className="mx-auto h-9 w-9 text-rose-400" />}
        <h1 className="mt-4 text-base font-semibold text-[var(--text-primary)]">
          {ok ? 'Google Drive Connected' : 'Connection Failed'}
        </h1>
        <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
          {ok ? 'This window will close automatically.' : 'Close this window and try again.'}
        </p>
      </Card>
    </main>
  )
}

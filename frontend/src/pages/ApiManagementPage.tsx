import { useEffect, useState, type FormEvent } from 'react'
import { CheckCircle, Clipboard, KeyRound, ShieldCheck, Trash2, UploadCloud } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { DummyModal } from '@/components/drive/DummyModal'
import { Input } from '@/components/ui/input'
import { PageHeader } from '@/components/drive/PageHeader'
import { API_URL, apiFetch, formatDate } from '@/lib/api'
import { cn } from '@/lib/utils'

type ApiKey = {
  id: string
  name: string
  keyPrefix: string
  scopes: string[]
  status: string
  lastUsedAt: string | null
  expiresAt: string | null
  revokedAt: string | null
  createdAt: string
}

const curlExample = `curl -X POST "${API_URL}/api/v1/uploads" \\
  -H "Authorization: Bearer 9d_live_xxx" \\
  -F 'filesMeta=[{"fieldName":"file-0","fileName":"hello.txt","mimeType":"text/plain","sizeBytes":"12"}]' \\
  -F "file-0=@hello.txt;type=text/plain"`

const jsExample = `const form = new FormData()
form.append('filesMeta', JSON.stringify([
  { fieldName: 'file-0', fileName: file.name, mimeType: file.type, sizeBytes: String(file.size) },
]))
form.append('file-0', file)

await fetch('${API_URL}/api/v1/uploads', {
  method: 'POST',
  headers: { Authorization: 'Bearer 9d_live_xxx' },
  body: form,
})`

export function ApiManagementPage() {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([])
  const [createOpen, setCreateOpen] = useState(false)
  const [keyName, setKeyName] = useState('')
  const [secret, setSecret] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function load() {
    const data = await apiFetch<{ apiKeys: ApiKey[] }>('/api-keys')
    setApiKeys(data.apiKeys)
  }

  useEffect(() => {
    load().catch((error) => setMessage(error instanceof Error ? error.message : 'Failed to load API keys'))
  }, [])

  async function createKey(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    try {
      const data = await apiFetch<{ apiKey: ApiKey; secret: string }>('/api-keys', { method: 'POST', body: JSON.stringify({ name: keyName }) })
      setSecret(data.secret)
      setKeyName('')
      setCreateOpen(false)
      await load()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to create API key')
    } finally {
      setLoading(false)
    }
  }

  async function revokeKey(id: string) {
    await apiFetch(`/api-keys/${id}`, { method: 'DELETE' })
    await load()
  }

  function copy(value: string) {
    navigator.clipboard.writeText(value).then(() => setMessage('Copied to clipboard.')).catch(() => setMessage('Failed to copy.'))
  }

  const activeKeys = apiKeys.filter((apiKey) => apiKey.status === 'active').length
  const usedKeys = apiKeys.filter((apiKey) => apiKey.lastUsedAt).length

  return (
    <div className="space-y-5">
      <PageHeader
        title="API Management"
        description="Create API keys, copy examples, and upload files from external apps."
        actions={
          <Button size="sm" className="w-full sm:w-auto" onClick={() => setCreateOpen(true)}>
            <KeyRound className="h-3.5 w-3.5" />
            Create API Key
          </Button>
        }
      />

      {message ? (
        <p className="rounded-lg border border-[var(--border-default)] bg-[var(--elevated-bg)] px-3.5 py-2.5 text-xs text-[var(--text-primary)]">
          {message}
        </p>
      ) : null}

      {secret ? (
        <Card className="min-w-0 overflow-hidden border-emerald-500/30 bg-emerald-500/5 p-4 sm:p-5">
          <div className="grid min-w-0 gap-4">
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/15 text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">Copy your API key now</p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">This secret is shown once. Store it securely before closing this page.</p>
              </div>
            </div>
            <div className="grid min-w-0 gap-2 lg:grid-cols-[minmax(0,1fr)_auto]">
              <code className="block min-w-0 max-w-full overflow-x-auto rounded-lg border border-[var(--border-default)] bg-[var(--elevated-bg)] p-2.5 text-xs font-medium text-[var(--text-primary)]">
                {secret}
              </code>
              <Button size="sm" className="w-full lg:w-auto" type="button" onClick={() => copy(secret)}>
                <Clipboard className="h-3.5 w-3.5" />
                Copy key
              </Button>
            </div>
          </div>
        </Card>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="p-4">
          <KeyRound className="h-4 w-4 text-[var(--text-secondary)]" />
          <p className="mt-3 text-2xl font-semibold tabular-nums">{activeKeys}</p>
          <p className="text-xs text-[var(--text-muted)]">Active keys</p>
        </Card>
        <Card className="p-4">
          <CheckCircle className="h-4 w-4 text-emerald-400" />
          <p className="mt-3 text-2xl font-semibold tabular-nums">{usedKeys}</p>
          <p className="text-xs text-[var(--text-muted)]">Used keys</p>
        </Card>
        <Card className="p-4">
          <UploadCloud className="h-4 w-4 text-[var(--text-secondary)]" />
          <p className="mt-3 text-2xl font-semibold tabular-nums">1</p>
          <p className="text-xs text-[var(--text-muted)]">Upload endpoint</p>
        </Card>
      </div>

      <Card className="min-w-0 p-4 sm:p-5">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">API Keys</h2>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">Keys can only upload files. Raw secrets are never stored.</p>
        </div>
        <div className="mt-4 grid gap-2.5">
          {apiKeys.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-default)] p-6 text-center">
              <KeyRound className="mx-auto h-7 w-7 text-[var(--text-muted)]" />
              <p className="mt-2.5 text-sm font-semibold">No API keys yet</p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">Create one key, copy it once, then use the docs below.</p>
              <Button size="sm" className="mt-4 w-full sm:w-auto" onClick={() => setCreateOpen(true)}>
                Create API Key
              </Button>
            </div>
          ) : (
            apiKeys.map((apiKey) => (
              <div
                key={apiKey.id}
                className="grid min-w-0 gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--elevated-bg)] p-3.5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center"
              >
                <div className="min-w-0">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <p className="min-w-0 break-words text-[13px] font-semibold text-[var(--text-primary)]">{apiKey.name}</p>
                    <span
                      className={cn(
                        'rounded-md border px-2 py-0.5 text-[10px] font-medium capitalize',
                        apiKey.status === 'active'
                          ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400'
                          : 'border-[var(--border-default)] bg-[var(--card-bg)] text-[var(--text-muted)]',
                      )}
                    >
                      {apiKey.status}
                    </span>
                  </div>
                  <div className="mt-2 grid min-w-0 gap-1 text-xs text-[var(--text-secondary)] sm:grid-cols-2">
                    <p className="min-w-0 truncate">
                      <span className="text-[var(--text-muted)]">Prefix:</span> {apiKey.keyPrefix}...
                    </p>
                    <p className="min-w-0 break-words">
                      <span className="text-[var(--text-muted)]">Created:</span> {formatDate(apiKey.createdAt)}
                    </p>
                    <p className="min-w-0 break-words">
                      <span className="text-[var(--text-muted)]">Last used:</span> {apiKey.lastUsedAt ? formatDate(apiKey.lastUsedAt) : 'Never'}
                    </p>
                    <p className="min-w-0 break-words">
                      <span className="text-[var(--text-muted)]">Scope:</span> {apiKey.scopes.join(', ')}
                    </p>
                  </div>
                </div>
                <Button className="w-full lg:w-auto" size="sm" variant="danger" onClick={() => revokeKey(apiKey.id)} disabled={apiKey.status === 'revoked'}>
                  <Trash2 className="h-3.5 w-3.5" />
                  Revoke
                </Button>
              </div>
            ))
          )}
        </div>
      </Card>

      <Card className="min-w-0 p-4 sm:p-5">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Upload API Docs</h2>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">Multipart upload uses the same storage routing as dashboard uploads.</p>
        </div>
        <div className="mt-4 grid gap-4 text-xs text-[var(--text-secondary)]">
          <div className="min-w-0">
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <p className="font-semibold text-[var(--text-primary)]">Endpoint</p>
              <Button variant="outline" size="sm" onClick={() => copy(`${API_URL}/api/v1/uploads`)}>
                <Clipboard className="h-3.5 w-3.5" />
                Copy
              </Button>
            </div>
            <code className="block min-w-0 max-w-full overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--elevated-bg)] p-3 text-xs text-[var(--text-primary)]">
              POST {API_URL}/api/v1/uploads
            </code>
          </div>
          <div className="min-w-0">
            <p className="mb-1.5 font-semibold text-[var(--text-primary)]">Auth Header</p>
            <code className="block min-w-0 max-w-full overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--elevated-bg)] p-3 text-xs text-[var(--text-primary)]">
              Authorization: Bearer 9d_live_xxx
            </code>
          </div>
          <div className="min-w-0">
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <p className="font-semibold text-[var(--text-primary)]">cURL</p>
              <Button variant="outline" size="sm" onClick={() => copy(curlExample)}>
                <Clipboard className="h-3.5 w-3.5" />
                Copy
              </Button>
            </div>
            <pre className="max-h-72 max-w-full overflow-auto rounded-lg border border-[var(--border-subtle)] bg-[#080808] p-3 text-xs leading-relaxed text-[var(--text-primary)]">
              {curlExample}
            </pre>
          </div>
          <div className="min-w-0">
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <p className="font-semibold text-[var(--text-primary)]">JavaScript</p>
              <Button variant="outline" size="sm" onClick={() => copy(jsExample)}>
                <Clipboard className="h-3.5 w-3.5" />
                Copy
              </Button>
            </div>
            <pre className="max-h-72 max-w-full overflow-auto rounded-lg border border-[var(--border-subtle)] bg-[#080808] p-3 text-xs leading-relaxed text-[var(--text-primary)]">
              {jsExample}
            </pre>
          </div>
        </div>
      </Card>

      <DummyModal open={createOpen} title="Create API Key" description="API keys can upload files using the public API." onClose={() => setCreateOpen(false)}>
        <form className="grid gap-4" onSubmit={createKey}>
          <Input placeholder="Key name" value={keyName} onChange={(event) => setKeyName(event.target.value)} required />
          <div className="grid gap-2 sm:flex sm:justify-end">
            <Button variant="outline" size="sm" type="button" onClick={() => setCreateOpen(false)} disabled={loading}>
              Cancel
            </Button>
            <Button size="sm" type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Key'}
            </Button>
          </div>
        </form>
      </DummyModal>
    </div>
  )
}

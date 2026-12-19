import { useEffect, useState } from 'react'
import { CheckCircle, Cloud, Database, Link2, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { PageHeader } from '@/components/drive/PageHeader'
import { apiFetch, formatBytes } from '@/lib/api'
import { cn } from '@/lib/utils'

type StorageSummary = { totalBytes: string; usedBytes: string; availableBytes: string }
type ConnectedAccount = {
  id: string
  email: string
  displayName?: string | null
  provider: string
  status: string
  storageAccount?: { totalBytes: string | null; usedBytes: string; availableBytes: string | null; lastSyncedAt: string | null } | null
}
type RoutingMode = 'most_available' | 'round_robin' | 'priority'
type RoutingPolicy = { mode: RoutingMode; priorityAccountIds: string[]; roundRobinCursor: number }

function providerLabel(provider: string) {
  if (provider === 's3') return 'S3 Storage'
  return 'Google Drive'
}

function ProviderIcon({ provider }: { provider: string }) {
  const Icon = provider === 's3' ? Database : Cloud
  return <Icon className="h-4 w-4" />
}

function storageLimitLabel(account: ConnectedAccount) {
  if (account.provider === 's3' && account.storageAccount?.totalBytes === null) return 'Unlimited'
  return formatBytes(account.storageAccount?.totalBytes)
}

function availableLabel(account: ConnectedAccount) {
  if (account.provider === 's3' && account.storageAccount?.availableBytes === null) return 'Unlimited'
  return formatBytes(account.storageAccount?.availableBytes)
}

function pct(account: ConnectedAccount) {
  const total = Number(account.storageAccount?.totalBytes ?? 0)
  const used = Number(account.storageAccount?.usedBytes ?? 0)
  return total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0
}

function statusBarColor(percent: number) {
  if (percent >= 80) return 'bg-rose-500'
  if (percent >= 50) return 'bg-amber-400'
  return 'bg-emerald-400'
}

export function QuotaTrackerPage() {
  const [summary, setSummary] = useState<StorageSummary | null>(null)
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([])
  const [routingPolicy, setRoutingPolicy] = useState<RoutingPolicy>({ mode: 'most_available', priorityAccountIds: [], roundRobinCursor: 0 })
  const [message, setMessage] = useState('')
  const [autoRefresh, setAutoRefresh] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [syncingAccountId, setSyncingAccountId] = useState<string | null>(null)

  async function load() {
    const [summaryData, accountData, policyData] = await Promise.all([
      apiFetch<StorageSummary>('/storage/summary'),
      apiFetch<{ accounts: ConnectedAccount[] }>('/connected-accounts'),
      apiFetch<{ policy: RoutingPolicy }>('/storage/routing-policy'),
    ])
    setSummary(summaryData)
    setAccounts(accountData.accounts)
    setRoutingPolicy(policyData.policy)
  }

  async function refresh() {
    setRefreshing(true)
    try {
      await load()
    } finally {
      setRefreshing(false)
    }
  }

  useEffect(() => {
    load().catch((error) => setMessage(error instanceof Error ? error.message : 'Failed to load quota tracker'))
  }, [])

  useEffect(() => {
    if (!autoRefresh) return
    const timer = window.setInterval(() => load().catch(() => undefined), 35_000)
    return () => window.clearInterval(timer)
  }, [autoRefresh])

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.data?.type !== 'GOOGLE_CONNECTED') return
      setMessage(event.data.status === 'success' ? 'Google Drive connected.' : 'Google Drive connection failed.')
      load().catch(() => undefined)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  async function connectDrive() {
    const popup = window.open('', 'google-drive-connect', 'width=540,height=720')
    if (popup) {
      popup.document.write('<html><head><title>Connecting...</title><style>body{font-family:Inter,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;background:#0A0A0A;color:#A0A0A0;}</style></head><body><div style="text-align:center;"><h2>Connecting to Google...</h2><p>Please wait while we redirect you.</p></div></body></html>')
    }
    try {
      const data = await apiFetch<{ url: string }>('/connected-accounts/google/connect-url')
      if (popup) {
        popup.location.href = data.url
      } else {
        window.location.href = data.url
      }
    } catch (e) {
      if (popup) popup.close()
      console.error('Failed to start Google Drive connection from Quota Tracker', e)
    }
  }

  async function sync(accountId: string) {
    setSyncingAccountId(accountId)
    try {
      await apiFetch(`/connected-accounts/${accountId}/sync-quota`, { method: 'POST' })
      await load()
    } finally {
      setSyncingAccountId(null)
    }
  }

  async function saveRoutingPolicy(nextPolicy: RoutingPolicy) {
    setRoutingPolicy(nextPolicy)
    const data = await apiFetch<{ policy: RoutingPolicy }>('/storage/routing-policy', {
      method: 'PATCH',
      body: JSON.stringify({ mode: nextPolicy.mode, priorityAccountIds: nextPolicy.priorityAccountIds }),
    })
    setRoutingPolicy(data.policy)
    setMessage('Upload routing policy updated.')
  }

  function orderedAccounts() {
    const byId = new Map(accounts.map((account) => [account.id, account]))
    const ordered = routingPolicy.priorityAccountIds.map((id) => byId.get(id)).filter((account): account is ConnectedAccount => Boolean(account))
    const orderedIds = new Set(ordered.map((account) => account.id))
    return [...ordered, ...accounts.filter((account) => !orderedIds.has(account.id))]
  }

  function moveAccount(accountId: string, direction: -1 | 1) {
    const ids = orderedAccounts().map((account) => account.id)
    const index = ids.indexOf(accountId)
    const target = index + direction
    if (index < 0 || target < 0 || target >= ids.length) return
    const nextIds = [...ids]
    const [item] = nextIds.splice(index, 1)
    nextIds.splice(target, 0, item)
    saveRoutingPolicy({ ...routingPolicy, priorityAccountIds: nextIds }).catch((error) =>
      setMessage(error instanceof Error ? error.message : 'Failed to update routing policy'),
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Quota Tracker"
        description="Track and manage connected provider storage limits and upload routing."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setAutoRefresh(!autoRefresh)}>
              <CheckCircle className={cn('h-3.5 w-3.5', autoRefresh && 'text-emerald-400')} />
              Auto-refresh {autoRefresh ? 'On' : 'Off'}
            </Button>
            <Button variant="outline" size="sm" onClick={refresh} disabled={refreshing}>
              <RefreshCw className={cn('h-3.5 w-3.5', refreshing && 'animate-spin')} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </Button>
            <Button size="sm" onClick={connectDrive}>
              <Link2 className="h-3.5 w-3.5" />
              Connect Drive
            </Button>
          </>
        }
      />

      {message ? (
        <p className="rounded-lg border border-[var(--border-default)] bg-[var(--elevated-bg)] px-3.5 py-2.5 text-xs text-[var(--text-primary)]">
          {message}
        </p>
      ) : null}

      <Card className="grid grid-cols-2 divide-y divide-[var(--border-subtle)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[var(--text-secondary)]">Total Storage</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{formatBytes(summary?.totalBytes)}</p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[var(--text-secondary)]">Used Storage</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{formatBytes(summary?.usedBytes)}</p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[var(--text-secondary)]">Available</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{formatBytes(summary?.availableBytes)}</p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[var(--text-secondary)]">Accounts</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{accounts.length}</p>
        </div>
      </Card>

      <Card className="p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Upload Routing Policy</h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">Choose how new uploads select connected storage accounts.</p>
          </div>
          <label className="grid gap-1.5 text-xs font-medium text-[var(--text-secondary)] lg:w-64">
            Routing mode
            <select
              className="sd-input h-9 rounded-lg px-2.5 text-xs"
              value={routingPolicy.mode}
              onChange={(event) =>
                saveRoutingPolicy({ ...routingPolicy, mode: event.target.value as RoutingMode }).catch((error) =>
                  setMessage(error instanceof Error ? error.message : 'Failed to update routing policy'),
                )
              }
            >
              <option value="most_available">Most available</option>
              <option value="round_robin">Round robin</option>
              <option value="priority">Priority order</option>
            </select>
          </label>
        </div>
        <div className="mt-4 grid gap-2.5">
          {orderedAccounts().map((account, index) => (
            <div
              key={account.id}
              className="flex flex-col gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--elevated-bg)] p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--card-bg)] text-[var(--text-primary)]">
                  <ProviderIcon provider={account.provider} />
                </div>
                <div>
                  <p className="text-[13px] font-medium text-[var(--text-primary)]">{account.displayName || account.email}</p>
                  <p className="text-xs text-[var(--text-muted)] tabular-nums">
                    {providerLabel(account.provider)} · {formatBytes(account.storageAccount?.usedBytes)} used · {availableLabel(account)} free
                  </p>
                </div>
              </div>
              <div className="flex gap-1.5">
                <Button variant="outline" size="sm" onClick={() => moveAccount(account.id, -1)} disabled={index === 0}>
                  Up
                </Button>
                <Button variant="outline" size="sm" onClick={() => moveAccount(account.id, 1)} disabled={index === accounts.length - 1}>
                  Down
                </Button>
              </div>
            </div>
          ))}
          {accounts.length === 0 ? <p className="text-xs text-[var(--text-muted)]">Connect storage accounts to configure routing.</p> : null}
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {accounts.length === 0 ? (
          <Card className="col-span-full p-8 text-center">
            <Cloud className="mx-auto h-8 w-8 text-[var(--text-muted)]" />
            <h2 className="mt-3 text-base font-semibold">No connected drives</h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">Connect Google Drive or S3-compatible storage to start tracking quota.</p>
            <Button size="sm" className="mt-4" onClick={connectDrive}>
              <Link2 className="h-3.5 w-3.5" />
              Connect Drive
            </Button>
          </Card>
        ) : (
          accounts.map((account) => {
            const percent = pct(account)
            const barColor = statusBarColor(percent)
            return (
              <Card key={account.id} className="overflow-hidden p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--elevated-bg)] text-[var(--text-primary)]">
                      <ProviderIcon provider={account.provider} />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-sm font-semibold text-[var(--text-primary)]">{providerLabel(account.provider)}</h2>
                      <p className="truncate text-xs text-[var(--text-secondary)]">{account.email}</p>
                    </div>
                  </div>
                  <Button variant="outline" size="icon" className="h-8 w-8 shrink-0" onClick={() => sync(account.id)} disabled={syncingAccountId === account.id}>
                    <RefreshCw className={cn('h-3.5 w-3.5', syncingAccountId === account.id && 'animate-spin')} />
                  </Button>
                </div>
                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-medium text-[var(--text-secondary)]">
                      <span className={cn('h-2 w-2 rounded-full', barColor)} />
                      Storage usage
                    </span>
                    <span className="font-semibold tabular-nums text-[var(--text-primary)]">{percent}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[var(--elevated-bg)]">
                    <div className={cn('h-full rounded-full transition-all', barColor)} style={{ width: `${percent}%` }} />
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs tabular-nums text-[var(--text-muted)]">
                    <span>
                      {formatBytes(account.storageAccount?.usedBytes)} / {storageLimitLabel(account)}
                    </span>
                    <span>Available {availableLabel(account)}</span>
                  </div>
                </div>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}

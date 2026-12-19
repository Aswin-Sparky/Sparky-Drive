import { useEffect, useState, useRef, type FormEvent } from 'react'
import { Bell, Cloud, Database, Globe, HardDrive, Link2, RefreshCw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { DummyModal } from '@/components/drive/DummyModal'
import { PageHeader } from '@/components/drive/PageHeader'
import { apiFetch, formatBytes, API_URL } from '@/lib/api'
import { getGravatarUrl } from '@/lib/gravatar'
import { getStoredUser, getAccessToken, clearAuthSession, updateStoredUser, type AuthUser } from '@/lib/auth'

type ConnectedAccount = { id: string; provider: string; email: string; displayName?: string | null; status: string; storageAccount?: { totalBytes: string | null; usedBytes: string; availableBytes: string | null; lastSyncedAt: string | null } | null }

function providerLabel(provider: string) {
  if (provider === 's3') return 'S3 Storage'
  return 'Google Drive'
}

function storageLimitLabel(account: ConnectedAccount) {
  if (account.provider === 's3' && account.storageAccount?.totalBytes === null) return 'Unlimited'
  return formatBytes(account.storageAccount?.totalBytes)
}

function availableLabel(account: ConnectedAccount) {
  if (account.provider === 's3' && account.storageAccount?.availableBytes === null) return 'Unlimited'
  return formatBytes(account.storageAccount?.availableBytes)
}

export function SettingsPage() {
  const user = getStoredUser()
  const [isAdmin, setIsAdmin] = useState(user?.role === 'admin')
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([])
  const [message, setMessage] = useState('')
  const [connecting, setConnecting] = useState(false)
  const [s3Open, setS3Open] = useState(false)
  const [connectingS3, setConnectingS3] = useState(false)
  const [s3Form, setS3Form] = useState({ name: '', bucket: '', region: 'us-east-1', endpoint: '', accessKeyId: '', secretAccessKey: '', forcePathStyle: false, quotaBytes: '' })
  const [syncingAccountId, setSyncingAccountId] = useState<string | null>(null)
  const [disconnectingAccountId, setDisconnectingAccountId] = useState<string | null>(null)
  const [accountToDisconnect, setAccountToDisconnect] = useState<ConnectedAccount | null>(null)
  const [profileImageUrl, setProfileImageUrl] = useState('')
  const [avatarError, setAvatarError] = useState(false)
  const [selectedAccountId, setSelectedAccountId] = useState('')
  const [updatingSystem, setUpdatingSystem] = useState(false)
  const [updateModalOpen, setUpdateModalOpen] = useState(false)
  const [updateModalTitle, setUpdateModalTitle] = useState('')

  // Google OAuth Config states
  const [googleClientId, setGoogleClientId] = useState('')
  const [googleClientSecret, setGoogleClientSecret] = useState('')
  const [googleRedirectUri, setGoogleRedirectUri] = useState('')
  const [defaultRedirectUri, setDefaultRedirectUri] = useState('')
  const [hasSecret, setHasSecret] = useState(false)
  const [savingGoogleConfig, setSavingGoogleConfig] = useState(false)
  const [showGoogleHelp, setShowGoogleHelp] = useState(false)

  // Live log polling states
  const [isPollingLog, setIsPollingLog] = useState(false)
  const [updateLog, setUpdateLog] = useState('')
  const [updateFinished, setUpdateFinished] = useState(false)
  const [updateSuccess, setUpdateSuccess] = useState<boolean | null>(null)
  const [reconnectCount, setReconnectCount] = useState(0)
  const logContainerRef = useRef<HTMLDivElement>(null)

  // Backup & Restore states
  const [downloadingBackup, setDownloadingBackup] = useState(false)
  const [restoringBackup, setRestoringBackup] = useState(false)
  const [restoreFile, setRestoreFile] = useState<File | null>(null)
  const [restoreMessage, setRestoreMessage] = useState('')
  const [restoreSuccess, setRestoreSuccess] = useState(false)

  async function downloadBackup() {
    setDownloadingBackup(true)
    try {
      const token = getAccessToken()
      const response = await fetch(`${API_URL}/system/backup`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (!response.ok) {
        throw new Error('Failed to retrieve database backup.')
      }
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'sparkys-drive-backup.db'
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    } catch (err: any) {
      alert('Failed to download backup: ' + err.message)
    } finally {
      setDownloadingBackup(false)
    }
  }

  function handleRestoreFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files.length > 0) {
      setRestoreFile(e.target.files[0])
    } else {
      setRestoreFile(null)
    }
  }

  async function restoreBackup() {
    if (!restoreFile) return
    if (!confirm('WARNING: Restoring database will overwrite all your current configurations, connected accounts, virtual folders, and user accounts. The server will restart. Are you sure you want to proceed?')) {
      return
    }

    setRestoringBackup(true)
    setRestoreMessage('')
    setRestoreSuccess(false)

    try {
      const token = getAccessToken()
      const formData = new FormData()
      formData.append('file', restoreFile)

      const response = await fetch(`${API_URL}/system/restore`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || 'Failed to restore database.')
      }

      setRestoreSuccess(true)
      setRestoreMessage(data.message || 'Database restored successfully! Logging you out and reloading...')

      setTimeout(() => {
        clearAuthSession()
        window.location.href = '/login'
      }, 4000)

    } catch (err: any) {
      setRestoreSuccess(false)
      setRestoreMessage(err.message || 'Failed to restore database.')
    } finally {
      setRestoringBackup(false)
    }
  }

  useEffect(() => {
    if (!isPollingLog) return

    let intervalId: any
    let active = true

    async function fetchLog() {
      try {
        const data = await apiFetch<{ log: string }>('/system/update-log')
        if (!active) return

        setUpdateLog(data.log)
        setReconnectCount(0)

        if (data.log.includes('=== System Update Completed:')) {
          setUpdateFinished(true)
          setUpdateSuccess(true)
          setIsPollingLog(false)
          setUpdateModalTitle('System Updated')
        }
      } catch (err) {
        if (!active) return
        setReconnectCount((prev) => prev + 1)
      }
    }

    fetchLog()
    intervalId = setInterval(fetchLog, 2000)

    return () => {
      active = false
      clearInterval(intervalId)
    }
  }, [isPollingLog])

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight
    }
  }, [updateLog])

  async function runSystemUpdate() {
    setUpdatingSystem(true)
    setMessage('')
    setUpdateLog('Initiating system update in the background...\n')
    setUpdateFinished(false)
    setUpdateSuccess(null)
    setReconnectCount(0)
    setUpdateModalTitle('System Updating')
    setUpdateModalOpen(true)

    try {
      await apiFetch<{ message: string }>('/system/update', { method: 'POST' })
      setIsPollingLog(true)
    } catch (error) {
      setUpdateModalTitle('System Update Failed')
      const errMsg = error instanceof Error ? error.message : 'System update failed to initiate.'
      setUpdateLog((prev) => prev + `\nError: ${errMsg}`)
      setUpdateFinished(true)
      setUpdateSuccess(false)
    } finally {
      setUpdatingSystem(false)
    }
  }

  async function saveGoogleConfig(event: FormEvent) {
    event.preventDefault()
    setSavingGoogleConfig(true)
    setMessage('')
    try {
      const res = await apiFetch<{ message: string }>('/system/google-config', {
        method: 'POST',
        body: JSON.stringify({
          clientId: googleClientId,
          clientSecret: googleClientSecret || undefined,
          redirectUri: googleRedirectUri || defaultRedirectUri,
        }),
      })
      setMessage(res.message || 'Google OAuth credentials saved.')
      setHasSecret(true)
      setGoogleClientSecret('')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to save Google OAuth configuration')
    } finally {
      setSavingGoogleConfig(false)
    }
  }

  const selectedAccount = accounts.find((account) => account.id === selectedAccountId) ?? accounts[0] ?? null

  async function load() {
    const data = await apiFetch<{ accounts: ConnectedAccount[] }>('/connected-accounts')
    setAccounts(data.accounts)

    // Instance-wide settings (Google credentials, updates, backup/restore) are admin-only.
    const me = await apiFetch<{ user: AuthUser }>('/auth/me')
    updateStoredUser(me.user)
    const admin = me.user.role === 'admin'
    setIsAdmin(admin)
    if (!admin) return

    try {
      const configData = await apiFetch<{ exists: boolean; clientId: string; redirectUri: string; hasSecret: boolean; defaultRedirectUri: string }>('/system/google-config')
      if (configData.exists) {
        setGoogleClientId(configData.clientId || '')
        setGoogleRedirectUri(configData.redirectUri || '')
        setHasSecret(configData.hasSecret || false)
      }
      setDefaultRedirectUri(configData.defaultRedirectUri || '')
    } catch (e) {
      console.error('Failed to load global Google config', e)
    }
  }

  useEffect(() => {
    load().catch((error) => setMessage(error instanceof Error ? error.message : 'Failed to load settings'))
  }, [])

  useEffect(() => {
    setAvatarError(false)
    getGravatarUrl(user?.email, 96).then(setProfileImageUrl).catch(() => setProfileImageUrl(''))
  }, [user?.email])

  useEffect(() => {
    if (accounts.length === 0) {
      setSelectedAccountId('')
      return
    }
    if (!accounts.some((account) => account.id === selectedAccountId)) setSelectedAccountId(accounts[0].id)
  }, [accounts, selectedAccountId])

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.data?.type !== 'GOOGLE_CONNECTED') return
      setMessage(event.data.status === 'success' ? 'Google Drive connected.' : 'Google Drive connection failed.')
      load().then(() => {
        window.dispatchEvent(new Event('9drive:storage-changed'))
      }).catch(() => undefined)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  async function connectDrive() {
    setConnecting(true)
    setMessage('')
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
    } catch (error) {
      if (popup) popup.close()
      setMessage(error instanceof Error ? error.message : 'Failed to start Google Drive connection')
    } finally {
      setConnecting(false)
    }
  }

  async function sync(accountId: string) {
    setSyncingAccountId(accountId)
    try {
      await apiFetch(`/connected-accounts/${accountId}/sync-quota`, { method: 'POST' })
      await load()
      window.dispatchEvent(new Event('9drive:storage-changed'))
    } finally {
      setSyncingAccountId(null)
    }
  }

  async function disconnect() {
    if (!accountToDisconnect) return
    setDisconnectingAccountId(accountToDisconnect.id)
    setMessage('')
    try {
      await apiFetch(`/connected-accounts/${accountToDisconnect.id}`, { method: 'DELETE' })
      setAccountToDisconnect(null)
      setMessage('Storage account disconnected.')
      await load()
      window.dispatchEvent(new Event('9drive:storage-changed'))
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to disconnect Google Drive account')
    } finally {
      setDisconnectingAccountId(null)
    }
  }

  async function connectS3(event: FormEvent) {
    event.preventDefault()
    setConnectingS3(true)
    setMessage('')
    try {
      await apiFetch('/connected-accounts/s3', { method: 'POST', body: JSON.stringify({ ...s3Form, endpoint: s3Form.endpoint || undefined, quotaBytes: s3Form.quotaBytes || null }) })
      setS3Open(false)
      setS3Form({ name: '', bucket: '', region: 'us-east-1', endpoint: '', accessKeyId: '', secretAccessKey: '', forcePathStyle: false, quotaBytes: '' })
      setMessage('S3 storage connected.')
      await load()
      window.dispatchEvent(new Event('9drive:storage-changed'))
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to connect S3 storage')
    } finally {
      setConnectingS3(false)
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Settings" description="Manage account, connected storage providers, and workspace configuration." actions={<><Button variant="outline" size="sm" onClick={() => setS3Open(true)}><Database className="h-3.5 w-3.5" />Connect S3</Button><Button size="sm" onClick={connectDrive} disabled={connecting}><Link2 className="h-3.5 w-3.5" />{connecting ? 'Connecting...' : 'Connect Drive'}</Button></>} />
      {message ? <p className="rounded-lg border border-[var(--border-default)] bg-[var(--elevated-bg)] px-3.5 py-2.5 text-xs text-[var(--text-primary)]">{message}</p> : null}
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <div className="grid gap-4">
          <Card className="p-4">
            <div className="flex items-center gap-3.5">
              {!profileImageUrl || avatarError ? (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--border-default)] bg-[var(--elevated-bg)] text-base font-semibold text-[var(--text-primary)] sm:h-14 sm:w-14">
                  {(user?.name ?? user?.email ?? 'U').trim().charAt(0).toUpperCase()}
                </div>
              ) : (
                <img
                  src={profileImageUrl}
                  alt="User avatar"
                  className="h-12 w-12 rounded-xl border border-[var(--border-default)] object-cover sm:h-14 sm:w-14"
                  onError={() => setAvatarError(true)}
                />
              )}
              <div className="flex-1"><h2 className="text-base font-semibold text-[var(--text-primary)]">{user?.name ?? 'User'}</h2><p className="mt-0.5 text-xs text-[var(--text-secondary)]">{user?.email ?? '-'}</p></div>
            </div>
          </Card>

          <Card className="overflow-hidden p-4">
            <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2"><Cloud className="h-4 w-4 text-[var(--text-secondary)]" /><h2 className="text-sm font-semibold text-[var(--text-primary)]">Google Drive</h2></div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">Connect one or more Google Drive accounts. Sparky&apos;s Drive will route uploads to an account with enough space.</p>
              </div>
              <Button className="w-full sm:w-32" size="sm" onClick={connectDrive} disabled={connecting}><Link2 className="h-3.5 w-3.5" />{connecting ? 'Opening...' : 'Connect Drive'}</Button>
            </div>
          </Card>

          <Card className="overflow-hidden p-4">
            <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2"><Database className="h-4 w-4 text-[var(--text-secondary)]" /><h2 className="text-sm font-semibold text-[var(--text-primary)]">S3 Compatible</h2></div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">Connect AWS S3, Cloudflare R2, MinIO, Wasabi, Backblaze B2, or custom endpoint storage.</p>
              </div>
              <Button className="w-full sm:w-32" size="sm" variant="outline" onClick={() => setS3Open(true)}><Database className="h-3.5 w-3.5" />Connect S3</Button>
            </div>
          </Card>

          <Card className="p-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Connected Storage Accounts</h2>
            <div className="mt-3.5 grid gap-3">
              {accounts.length === 0 ? <p className="text-xs text-[var(--text-muted)]">No connected storage account yet.</p> : <>
                <label className="grid gap-1.5 text-xs font-medium text-[var(--text-secondary)]">Choose Account<select className="sd-input h-9 rounded-lg px-2.5 text-xs" value={selectedAccount?.id ?? ''} onChange={(event) => setSelectedAccountId(event.target.value)}>{accounts.map((account) => <option key={account.id} value={account.id}>{providerLabel(account.provider)} - {account.displayName || account.email} ({account.status})</option>)}</select></label>
                {selectedAccount ? <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--elevated-bg)] p-3.5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0"><p className="break-all text-[13px] font-medium text-[var(--text-primary)]">{selectedAccount.displayName || selectedAccount.email}</p><p className="mt-0.5 text-xs text-[var(--text-muted)]">{providerLabel(selectedAccount.provider)} · {selectedAccount.status}</p></div>
                    <div className="grid grid-cols-2 gap-2 sm:flex"><Button className="w-full" size="sm" variant="outline" onClick={() => sync(selectedAccount.id)} disabled={syncingAccountId === selectedAccount.id}><RefreshCw className={syncingAccountId === selectedAccount.id ? 'h-3.5 w-3.5 animate-spin' : 'h-3.5 w-3.5'} />{syncingAccountId === selectedAccount.id ? 'Syncing...' : 'Sync'}</Button><Button className="w-full" size="sm" variant="danger" onClick={() => setAccountToDisconnect(selectedAccount)}><Trash2 className="h-3.5 w-3.5" />Disconnect</Button></div>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] p-2.5"><p className="font-semibold tabular-nums text-[var(--text-primary)]">{formatBytes(selectedAccount.storageAccount?.usedBytes)}</p><p className="mt-0.5 text-[10px] text-[var(--text-muted)]">Used</p></div>
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] p-2.5"><p className="font-semibold tabular-nums text-[var(--text-primary)]">{storageLimitLabel(selectedAccount)}</p><p className="mt-0.5 text-[10px] text-[var(--text-muted)]">Total</p></div>
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] p-2.5"><p className="font-semibold tabular-nums text-[var(--text-primary)]">{availableLabel(selectedAccount)}</p><p className="mt-0.5 text-[10px] text-[var(--text-muted)]">Free</p></div>
                  </div>
                </div> : null}
              </>}
            </div>
          </Card>

          {isAdmin && (<>
          <Card className="p-4">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div className="flex items-center gap-2">
                <Cloud className="h-4 w-4 text-[var(--text-secondary)]" />
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">Google OAuth Credentials</h2>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                type="button"
                onClick={() => setShowGoogleHelp(!showGoogleHelp)}
              >
                {showGoogleHelp ? 'Hide Guide' : 'Setup Guide'}
              </Button>
            </div>

            {showGoogleHelp && (
              <div className="mb-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--elevated-bg)] p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                <p className="mb-1.5 font-semibold text-[var(--text-primary)]">How to setup Google credentials:</p>
                <ol className="list-decimal space-y-1.5 pl-4">
                  <li>Go to <a href="https://console.cloud.google.com" target="_blank" rel="noopener noreferrer" className="text-[var(--text-primary)] underline">Google Cloud Console</a>.</li>
                  <li>Enable the <strong>Google Drive API</strong> in your project.</li>
                  <li>Go to <strong>APIs &amp; Services &gt; Credentials</strong>, click <strong>Create Credentials &gt; OAuth client ID</strong>.</li>
                  <li>Set application type to <strong>Web application</strong>.</li>
                  <li>Add this exact URL under <strong>Authorized redirect URIs</strong>:
                    <div className="mt-1 select-all overflow-x-auto rounded border border-[var(--border-default)] bg-[var(--card-bg)] p-1.5 font-mono text-[11px] text-[var(--text-primary)]">
                      {googleRedirectUri || defaultRedirectUri}
                    </div>
                  </li>
                  <li>Copy the generated <strong>Client ID</strong> and <strong>Client Secret</strong> into the form below and save.</li>
                </ol>
              </div>
            )}

            <form onSubmit={saveGoogleConfig} className="grid gap-3.5">
              <label className="grid gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                Client ID
                <input
                  className="sd-input h-9 rounded-lg px-3 text-xs"
                  placeholder="Enter Google Client ID"
                  value={googleClientId}
                  onChange={(e) => setGoogleClientId(e.target.value)}
                  required
                />
              </label>

              <label className="grid gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                Client Secret {hasSecret && <span className="font-normal text-emerald-400">(Already Configured)</span>}
                <input
                  className="sd-input h-9 rounded-lg px-3 text-xs"
                  type="password"
                  placeholder={hasSecret ? '••••••••••••••••••••••••' : 'Enter Google Client Secret'}
                  value={googleClientSecret}
                  onChange={(e) => setGoogleClientSecret(e.target.value)}
                  required={!hasSecret}
                />
              </label>

              <label className="grid gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                Redirect URI (Optional)
                <input
                  className="sd-input h-9 rounded-lg px-3 text-xs"
                  placeholder={defaultRedirectUri}
                  value={googleRedirectUri}
                  onChange={(e) => setGoogleRedirectUri(e.target.value)}
                />
              </label>

              <div className="mt-1 flex justify-end">
                <Button type="submit" disabled={savingGoogleConfig} size="sm">
                  {savingGoogleConfig ? 'Saving...' : 'Save Credentials'}
                </Button>
              </div>
            </form>
          </Card>

          <Card className="overflow-hidden p-4">
            <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <RefreshCw className="h-4 w-4 text-[var(--text-secondary)]" />
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">System Update</h2>
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Pull the latest code from GitHub. Dev servers will automatically restart.
                </p>
              </div>
              <Button
                className="w-full sm:w-32"
                variant="outline"
                size="sm"
                onClick={runSystemUpdate}
                disabled={updatingSystem}
              >
                <RefreshCw className={updatingSystem ? 'h-3.5 w-3.5 animate-spin' : 'h-3.5 w-3.5'} />
                {updatingSystem ? 'Updating...' : 'Update Code'}
              </Button>
            </div>
          </Card>

          <Card className="overflow-hidden p-4">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-[var(--text-secondary)]" />
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">Backup &amp; Restore Database</h2>
                </div>
                <span className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">Database Snapshot</span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--elevated-bg)] p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
                      <HardDrive className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-[var(--text-primary)]">Download Database Backup</h3>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                        Save a copy of your active database containing accounts, virtual folders, file metadata, and configurations.
                      </p>
                    </div>
                  </div>
                  <Button
                    className="mt-4 w-full"
                    size="sm"
                    variant="outline"
                    onClick={downloadBackup}
                    disabled={downloadingBackup}
                  >
                    <HardDrive className="h-3.5 w-3.5" />
                    {downloadingBackup ? 'Downloading...' : 'Download Backup'}
                  </Button>
                </div>

                <div className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--elevated-bg)] p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/25 bg-amber-500/10 text-amber-400">
                      <RefreshCw className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-[var(--text-primary)]">Restore Database Backup</h3>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                        Upload a previously downloaded Sparky&apos;s Drive backup file to replace the active database.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-2.5">
                    <input
                      type="file"
                      accept=".db"
                      onChange={handleRestoreFileChange}
                      className="block w-full cursor-pointer rounded-lg border border-[var(--border-default)] bg-[var(--card-bg)] p-1 text-xs text-[var(--text-secondary)] file:mr-2.5 file:rounded-md file:border-0 file:bg-[var(--elevated-bg)] file:px-2.5 file:py-1 file:text-[11px] file:font-medium file:text-[var(--text-primary)]"
                    />
                    <Button
                      className="w-full"
                      size="sm"
                      variant={restoreFile ? 'default' : 'outline'}
                      onClick={restoreBackup}
                      disabled={!restoreFile || restoringBackup}
                    >
                      <RefreshCw className={restoringBackup ? 'h-3.5 w-3.5 animate-spin' : 'h-3.5 w-3.5'} />
                      {restoringBackup ? 'Restoring & Restarting...' : 'Restore Backup'}
                    </Button>
                  </div>
                </div>
              </div>

              {restoreMessage && (
                <p className={restoreSuccess ? 'rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-400' : 'rounded-lg border border-rose-500/25 bg-rose-500/10 p-3 text-xs font-medium text-rose-400'}>
                  {restoreMessage}
                </p>
              )}
            </div>
          </Card>
          </>)}
        </div>
        <div className="grid h-fit gap-3 sm:grid-cols-3 lg:grid-cols-1 lg:gap-3">
          <Card className="p-4"><HardDrive className="h-4 w-4 text-[var(--text-secondary)]" /><h2 className="mt-2.5 text-xs font-semibold">Storage</h2><p className="mt-1 text-xs text-[var(--text-muted)]">Connected accounts: {accounts.length}</p></Card>
          <Card className="p-4"><Bell className="h-4 w-4 text-[var(--text-secondary)]" /><h2 className="mt-2.5 text-xs font-semibold">Notifications</h2><p className="mt-1 text-xs text-[var(--text-muted)]">Email and app alerts are active.</p></Card>
          <Card className="p-4"><Globe className="h-4 w-4 text-[var(--text-secondary)]" /><h2 className="mt-2.5 text-xs font-semibold">Region</h2><p className="mt-1 text-xs text-[var(--text-muted)]">Workspace region: cloud gateway.</p></Card>
        </div>
      </div>
      <DummyModal open={s3Open} title="Connect S3 Storage" description="Use any S3-compatible provider with custom endpoint support." onClose={() => setS3Open(false)}>
        <form className="grid gap-3" onSubmit={connectS3}>
          <input className="sd-input h-9 rounded-lg px-3 text-xs" placeholder="Display name" value={s3Form.name} onChange={(event) => setS3Form({ ...s3Form, name: event.target.value })} required />
          <input className="sd-input h-9 rounded-lg px-3 text-xs" placeholder="Bucket" value={s3Form.bucket} onChange={(event) => setS3Form({ ...s3Form, bucket: event.target.value })} required />
          <input className="sd-input h-9 rounded-lg px-3 text-xs" placeholder="Region" value={s3Form.region} onChange={(event) => setS3Form({ ...s3Form, region: event.target.value })} required />
          <input className="sd-input h-9 rounded-lg px-3 text-xs" placeholder="Endpoint URL (optional)" value={s3Form.endpoint} onChange={(event) => setS3Form({ ...s3Form, endpoint: event.target.value })} />
          <input className="sd-input h-9 rounded-lg px-3 text-xs" placeholder="Access key ID" value={s3Form.accessKeyId} onChange={(event) => setS3Form({ ...s3Form, accessKeyId: event.target.value })} required />
          <input className="sd-input h-9 rounded-lg px-3 text-xs" placeholder="Secret access key" type="password" value={s3Form.secretAccessKey} onChange={(event) => setS3Form({ ...s3Form, secretAccessKey: event.target.value })} required />
          <input className="sd-input h-9 rounded-lg px-3 text-xs" placeholder="Quota bytes (optional)" inputMode="numeric" value={s3Form.quotaBytes} onChange={(event) => setS3Form({ ...s3Form, quotaBytes: event.target.value })} />
          <label className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]"><input type="checkbox" className="accent-neutral-200" checked={s3Form.forcePathStyle} onChange={(event) => setS3Form({ ...s3Form, forcePathStyle: event.target.checked })} />Force path style</label>
          <div className="grid gap-2 pt-1 sm:flex sm:justify-end"><Button variant="outline" size="sm" type="button" onClick={() => setS3Open(false)} disabled={connectingS3}>Cancel</Button><Button size="sm" type="submit" disabled={connectingS3}>{connectingS3 ? 'Connecting...' : 'Connect S3'}</Button></div>
        </form>
      </DummyModal>
      <DummyModal open={Boolean(accountToDisconnect)} title="Disconnect storage?" description="This will remove this storage account from Sparky's Drive. Existing file records for this account may no longer be usable." onClose={() => setAccountToDisconnect(null)}>
        <div className="grid gap-4">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--elevated-bg)] p-3.5 text-xs text-[var(--text-secondary)]">
            <p className="font-semibold text-[var(--text-primary)]">{accountToDisconnect?.email}</p>
            <p className="mt-1 tabular-nums">Used storage: {formatBytes(accountToDisconnect?.storageAccount?.usedBytes)}</p>
          </div>
          <div className="grid gap-2 sm:flex sm:justify-end">
            <Button variant="outline" size="sm" onClick={() => setAccountToDisconnect(null)} disabled={Boolean(disconnectingAccountId)}>Cancel</Button>
            <Button variant="danger" size="sm" onClick={disconnect} disabled={Boolean(disconnectingAccountId)}><Trash2 className="h-3.5 w-3.5" />{disconnectingAccountId ? 'Disconnecting...' : 'Disconnect'}</Button>
          </div>
        </div>
      </DummyModal>

      <DummyModal
        open={updateModalOpen}
        title={updateModalTitle}
        description={
          updateFinished
            ? (updateSuccess ? 'System updated successfully' : 'Update failed')
            : 'Live installation logs'
        }
        className="max-w-2xl"
        onClose={() => {
          if (!updateFinished) {
            if (!confirm('The update is still running in the background. Close log viewer?')) {
              return
            }
          }
          setUpdateModalOpen(false)
          setIsPollingLog(false)
          if (updateFinished && updateSuccess) {
            window.location.reload()
          }
        }}
      >
        <div className="grid gap-4">
          <div
            ref={logContainerRef}
            className="relative h-80 overflow-y-auto rounded-lg border border-[var(--border-default)] bg-[#080808] p-4 font-mono text-xs leading-relaxed text-[var(--text-secondary)] select-text"
          >
            <pre className="whitespace-pre-wrap">{updateLog}</pre>
            {!updateFinished && (
              <div className="mt-3 flex items-center gap-2 text-[var(--text-primary)]">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                <span>
                  {reconnectCount > 0
                    ? `Rebooting server and reconnecting... (attempt ${reconnectCount})`
                    : 'Installing updates...'}
                </span>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (!updateFinished) {
                  if (!confirm('The update is still running. Close log viewer?')) return
                }
                setUpdateModalOpen(false)
                setIsPollingLog(false)
                if (updateFinished && updateSuccess) {
                  window.location.reload()
                }
              }}
            >
              Close
            </Button>
            {updateFinished && updateSuccess && (
              <Button size="sm" onClick={() => window.location.reload()}>
                Reload Page
              </Button>
            )}
          </div>
        </div>
      </DummyModal>
    </div>
  )
}

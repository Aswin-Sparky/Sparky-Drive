import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Cloud,
  Database,
  FileText,
  Folder,
  FolderPlus,
  History,
  RefreshCw,
  Upload,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { DummyModal } from '@/components/drive/DummyModal'
import { FileIcon } from '@/components/drive/FileIcon'
import { Input } from '@/components/ui/input'
import { useUpload } from '@/context/UploadContext'
import { useDriveLayoutActions } from '@/layouts/DriveLayout'
import { apiFetch, formatBytes, formatDate } from '@/lib/api'
import { getStoredUser } from '@/lib/auth'
import { cn } from '@/lib/utils'

type StorageSummary = { totalBytes: string; usedBytes: string; availableBytes: string }
type StorageBreakdown = { photo: string; video: string; document: string }
type ConnectedAccount = {
  id: string
  provider: string
  email: string
  displayName?: string | null
  status: string
  storageAccount?: { totalBytes: string | null; usedBytes: string; availableBytes: string | null } | null
}
type BackendFile = {
  id: string
  name: string
  mimeType: string
  sizeBytes: string
  createdAt: string
  folderId?: string | null
  connectedAccount?: { email: string; provider: string }
  folder?: { id: string; name: string } | null
}
type BackendFolder = { id: string; name: string; color: string; updatedAt: string }
type AuditLog = { id: string; action: string; entityType: string; createdAt: string; metadata: unknown }
type InvitesResponse = { sent: Array<{ id: string }>; received: Array<{ id: string }> }

function greetingForHour() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

function mimeToKind(mimeType: string): 'image' | 'video' | 'pdf' | 'doc' {
  if (mimeType.startsWith('image/')) return 'image'
  if (mimeType.startsWith('video/')) return 'video'
  if (mimeType.includes('pdf')) return 'pdf'
  return 'doc'
}

function RadialTickGauge({
  usedPercent,
  totalLabel,
  usedLabel,
  availableLabel,
}: {
  usedPercent: number
  totalLabel: string
  usedLabel: string
  availableLabel: string
}) {
  const totalTicks = 40
  const activeTicks = Math.round((Math.min(100, Math.max(0, usedPercent)) / 100) * totalTicks)

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex h-44 w-44 items-center justify-center">
        <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90" aria-hidden="true">
          {Array.from({ length: totalTicks }).map((_, index) => {
            const angle = (index / totalTicks) * 2 * Math.PI
            const r1 = 66
            const r2 = 82
            const x1 = 90 + r1 * Math.cos(angle)
            const y1 = 90 + r1 * Math.sin(angle)
            const x2 = 90 + r2 * Math.cos(angle)
            const y2 = 90 + r2 * Math.sin(angle)
            const active = index < activeTicks
            return (
              <line
                key={index}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={active ? 'var(--text-primary)' : 'var(--border-default)'}
                strokeWidth="3.5"
                strokeLinecap="round"
                opacity={active ? 0.92 : 0.65}
              />
            )
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] font-medium text-[var(--text-muted)]">Total Capacity</span>
          <span className="mt-0.5 text-lg font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
            {totalLabel}
          </span>
          <span className="mt-0.5 text-[11px] tabular-nums text-[var(--text-secondary)]">
            {usedPercent}% used
          </span>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-center gap-5 text-xs text-[var(--text-secondary)]">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[var(--text-primary)]" />
          Used ({usedLabel})
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[var(--border-strong)]" />
          Free ({availableLabel})
        </span>
      </div>
    </div>
  )
}

export function DashboardPage() {
  const navigate = useNavigate()
  const user = getStoredUser()
  const { setHeaderActions } = useDriveLayoutActions()
  const { uploadFiles } = useUpload()

  const [summary, setSummary] = useState<StorageSummary | null>(null)
  const [breakdown, setBreakdown] = useState<StorageBreakdown>({ photo: '0', video: '0', document: '0' })
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([])
  const [files, setFiles] = useState<BackendFile[]>([])
  const [folders, setFolders] = useState<BackendFolder[]>([])
  const [recentFolders, setRecentFolders] = useState<BackendFolder[]>([])
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [sharedCount, setSharedCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const [uploadOpen, setUploadOpen] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [selectedTargetAccountId, setSelectedTargetAccountId] = useState('')
  const [folderOpen, setFolderOpen] = useState(false)
  const [folderName, setFolderName] = useState('')

  async function loadDashboard() {
    setLoading(true)
    setErrorMessage('')
    try {
      const [summaryRes, breakdownRes, accountsRes, filesRes, foldersRes, recentFoldersRes, invitesRes, logsRes] =
        await Promise.all([
          apiFetch<StorageSummary>('/storage/summary'),
          apiFetch<StorageBreakdown>('/storage/breakdown'),
          apiFetch<{ accounts: ConnectedAccount[] }>('/connected-accounts'),
          apiFetch<{ files: BackendFile[] }>('/files'),
          apiFetch<{ folders: BackendFolder[] }>('/folders?all=1'),
          apiFetch<{ folders: BackendFolder[] }>('/folders/recent?limit=4'),
          apiFetch<InvitesResponse>('/invites'),
          apiFetch<{ logs: AuditLog[] }>('/audit-logs'),
        ])

      setSummary(summaryRes)
      setBreakdown(breakdownRes)
      setAccounts(accountsRes.accounts)
      setFiles(filesRes.files)
      setFolders(foldersRes.folders)
      setRecentFolders(recentFoldersRes.folders)
      setSharedCount(invitesRes.sent.length + invitesRes.received.length)
      setLogs(logsRes.logs.slice(0, 4))
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard().catch(() => undefined)
    const onRefresh = () => loadDashboard().catch(() => undefined)
    window.addEventListener('9drive:storage-changed', onRefresh)
    window.addEventListener('9drive:upload-completed', onRefresh)
    return () => {
      window.removeEventListener('9drive:storage-changed', onRefresh)
      window.removeEventListener('9drive:upload-completed', onRefresh)
    }
  }, [])

  async function handleSync() {
    setSyncing(true)
    setMessage('')
    try {
      const res = await apiFetch<{ results: Array<{ created: number; updated: number; deleted: number }> }>('/files/sync-google', {
        method: 'POST',
        body: JSON.stringify({}),
      })
      const totals = res.results.reduce(
        (acc, item) => ({
          created: acc.created + item.created,
          updated: acc.updated + item.updated,
          deleted: acc.deleted + item.deleted,
        }),
        { created: 0, updated: 0, deleted: 0 },
      )
      setMessage(`Synced ${res.results.length} account(s): ${totals.created} added, ${totals.updated} updated, ${totals.deleted} removed.`)
      await loadDashboard()
      window.dispatchEvent(new Event('9drive:storage-changed'))
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to sync Google Drive')
    } finally {
      setSyncing(false)
    }
  }

  useEffect(() => {
    setHeaderActions(
      <div className="flex items-center gap-2">
        <Button size="sm" onClick={() => setUploadOpen(true)}>
          <Upload className="h-3.5 w-3.5" />
          Upload
        </Button>
        <Button size="sm" variant="outline" onClick={() => setFolderOpen(true)}>
          <FolderPlus className="h-3.5 w-3.5" />
          New Folder
        </Button>
        <Button size="sm" variant="outline" disabled={syncing} onClick={handleSync}>
          <RefreshCw className={cn('h-3.5 w-3.5', syncing && 'animate-spin')} />
          {syncing ? 'Syncing...' : 'Sync'}
        </Button>
      </div>,
    )
  }, [syncing])

  async function handleUploadSubmit(event: FormEvent) {
    event.preventDefault()
    if (selectedFiles.length === 0) return
    const batch = [...selectedFiles]
    const accountId = selectedTargetAccountId || null
    setSelectedFiles([])
    setSelectedTargetAccountId('')
    setUploadOpen(false)
    await uploadFiles(batch, null, accountId).catch(() => undefined)
  }

  async function handleCreateFolder(event: FormEvent) {
    event.preventDefault()
    if (!folderName.trim()) return
    await apiFetch('/folders', { method: 'POST', body: JSON.stringify({ name: folderName.trim() }) })
    setFolderName('')
    setFolderOpen(false)
    await loadDashboard()
  }

  const usedBytes = Number(summary?.usedBytes ?? 0)
  const totalBytes = Number(summary?.totalBytes ?? 0)
  const usedPercent = totalBytes > 0 ? Math.min(100, Math.round((usedBytes / totalBytes) * 100)) : 0

  const photoBytes = Number(breakdown.photo ?? 0)
  const videoBytes = Number(breakdown.video ?? 0)
  const docBytes = Number(breakdown.document ?? 0)
  const categorizedTotal = photoBytes + videoBytes + docBytes
  const photoPct = categorizedTotal > 0 ? Math.round((photoBytes / categorizedTotal) * 100) : 0
  const videoPct = categorizedTotal > 0 ? Math.round((videoBytes / categorizedTotal) * 100) : 0
  const docPct = categorizedTotal > 0 ? Math.max(0, 100 - photoPct - videoPct) : 0

  const firstName = user?.name?.trim().split(/\s+/)[0] || ''

  return (
    <div className="space-y-5">
      {/* Greeting Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
            {greetingForHour()}{firstName ? `, ${firstName}` : ''}
          </h1>
          <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
            Overview of your connected drives, files, and storage capacity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:hidden">
          <Button size="sm" onClick={() => setUploadOpen(true)}>
            <Upload className="h-3.5 w-3.5" />Upload
          </Button>
          <Button size="sm" variant="outline" onClick={() => setFolderOpen(true)}>
            <FolderPlus className="h-3.5 w-3.5" />New Folder
          </Button>
          <Button size="sm" variant="outline" disabled={syncing} onClick={handleSync}>
            <RefreshCw className={cn('h-3.5 w-3.5', syncing && 'animate-spin')} />
            {syncing ? 'Syncing...' : 'Sync'}
          </Button>
        </div>
      </div>

      {errorMessage ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
          <span>{errorMessage}</span>
          <Button size="sm" variant="outline" onClick={() => loadDashboard()}>
            Retry
          </Button>
        </div>
      ) : null}

      {message ? (
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--elevated-bg)] px-3.5 py-2.5 text-xs text-[var(--text-primary)]">
          {message}
        </div>
      ) : null}

      {/* Top 3-Column KPI Strip (Reference-inspired divided metrics) */}
      <Card className="grid grid-cols-1 divide-y divide-[var(--border-subtle)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[var(--text-secondary)]">Storage Used</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
            {formatBytes(summary?.usedBytes)}
          </p>
          <p className="mt-1.5 text-xs text-[var(--text-muted)]">
            <span className="font-medium text-emerald-400 tabular-nums">{usedPercent}%</span> of {formatBytes(summary?.totalBytes)} total
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[var(--text-secondary)]">Files &amp; Folders</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
            {files.length}
          </p>
          <p className="mt-1.5 text-xs text-[var(--text-muted)]">
            Across <span className="font-medium text-[var(--text-primary)] tabular-nums">{folders.length}</span> virtual folder{folders.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[var(--text-secondary)]">Shared &amp; Connected</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
            {sharedCount}
          </p>
          <p className="mt-1.5 text-xs text-[var(--text-muted)]">
            <span className="font-medium text-[var(--text-primary)] tabular-nums">{accounts.length}</span> connected storage account{accounts.length === 1 ? '' : 's'}
          </p>
        </div>
      </Card>

      {/* Main 2-Column Bento Grid */}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        {/* Left Column */}
        <div className="space-y-4">
          {/* Quick-access folders + Recent files */}
          <Card className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">Recent Files &amp; Folders</h2>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">Jump back into your latest uploads</p>
              </div>
              <Link
                to="/all-files"
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Open All Files
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Quick-access folders */}
            {recentFolders.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {recentFolders.map((folder) => (
                  <button
                    key={folder.id}
                    type="button"
                    onClick={() => navigate(`/all-files?folderId=${folder.id}`)}
                    className="flex items-center gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--elevated-bg)] px-3 py-2.5 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--elevated-hover)] cursor-pointer"
                  >
                    <Folder className="h-4 w-4 shrink-0 text-amber-400" />
                    <span className="truncate text-xs font-medium text-[var(--text-primary)]">{folder.name}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Recent files list */}
            <div className="mt-4 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
              {loading && files.length === 0 ? (
                <p className="py-6 text-center text-xs text-[var(--text-muted)]">Loading workspace files...</p>
              ) : files.length === 0 ? (
                <div className="py-8 text-center">
                  <FileText className="mx-auto h-7 w-7 text-[var(--text-muted)]" />
                  <p className="mt-2 text-xs font-medium text-[var(--text-secondary)]">No files uploaded yet</p>
                  <Button size="sm" className="mt-3" onClick={() => setUploadOpen(true)}>
                    <Upload className="h-3.5 w-3.5" />
                    Upload First File
                  </Button>
                </div>
              ) : (
                files.slice(0, 6).map((file) => (
                  <div
                    key={file.id}
                    onClick={() => navigate(file.folderId ? `/all-files?folderId=${file.folderId}` : '/all-files')}
                    className="flex items-center justify-between gap-3 py-2.5 transition-colors hover:bg-[var(--elevated-bg)]/50 px-2 -mx-2 rounded-lg cursor-pointer"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FileIcon kind={mimeToKind(file.mimeType)} className="h-7 w-7 p-1.5" />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-[var(--text-primary)]">{file.name}</p>
                        <p className="truncate text-[11px] text-[var(--text-muted)]">
                          {file.folder?.name ? `${file.folder.name} · ` : ''}
                          {file.connectedAccount?.email ?? 'Storage'}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-xs font-medium tabular-nums text-[var(--text-primary)]">
                        {formatBytes(file.sizeBytes)}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">{formatDate(file.createdAt)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Bottom Split: Recent Activity + Storage Breakdown */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
                  <History className="h-3.5 w-3.5" />
                  Recent Activity
                </span>
                <Link to="/activity" className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                  View all →
                </Link>
              </div>
              <div className="mt-4 space-y-2.5">
                {logs.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">No recent activity recorded yet.</p>
                ) : (
                  logs.map((log) => (
                    <div key={log.id} className="flex items-center justify-between gap-3 text-xs">
                      <span className="truncate font-medium text-[var(--text-primary)]">
                        {log.action.replace(/_/g, ' ').toLowerCase()}
                      </span>
                      <span className="shrink-0 tabular-nums text-[var(--text-muted)]">
                        {formatDate(log.createdAt)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card className="p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-secondary)]">Storage Breakdown</span>
                <Link to="/quota" className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                  Manage →
                </Link>
              </div>
              <p className="mt-2 text-xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
                {formatBytes(String(categorizedTotal))}
              </p>
              {/* Segmented Bar */}
              <div className="mt-4 flex h-3 w-full gap-1 overflow-hidden rounded-md bg-[var(--elevated-bg)] p-0.5">
                {categorizedTotal > 0 ? (
                  <>
                    {photoPct > 0 && <div className="h-full rounded-sm bg-emerald-400" style={{ width: `${photoPct}%` }} />}
                    {videoPct > 0 && <div className="h-full rounded-sm bg-sky-400" style={{ width: `${videoPct}%` }} />}
                    {docPct > 0 && <div className="h-full rounded-sm bg-amber-400" style={{ width: `${docPct}%` }} />}
                  </>
                ) : (
                  <div className="h-full w-full rounded-sm bg-[var(--border-default)]" />
                )}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[var(--text-secondary)]">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Photos {formatBytes(breakdown.photo)}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-sky-400" />
                  Videos {formatBytes(breakdown.video)}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  Docs {formatBytes(breakdown.document)}
                </span>
              </div>
            </Card>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          <Card className="p-5">
            <RadialTickGauge
              usedPercent={usedPercent}
              totalLabel={formatBytes(summary?.totalBytes)}
              usedLabel={formatBytes(summary?.usedBytes)}
              availableLabel={formatBytes(summary?.availableBytes)}
            />
            <Link
              to="/quota"
              className="mt-5 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--elevated-bg)] text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--elevated-hover)]"
            >
              View Quota Detail
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Card>

          <Card className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Connected Storage</h2>
              <Link to="/settings" className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                Settings →
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {accounts.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[var(--border-default)] p-4 text-center">
                  <p className="text-xs text-[var(--text-secondary)]">No storage accounts connected.</p>
                  <Link to="/settings" className="mt-2 inline-block text-xs font-medium text-[var(--text-primary)] underline">
                    Connect Google Drive or S3
                  </Link>
                </div>
              ) : (
                accounts.slice(0, 3).map((acc) => (
                  <div
                    key={acc.id}
                    className="space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--elevated-bg)] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 font-medium text-[var(--text-primary)] truncate">
                        {acc.provider === 's3' ? <Database className="h-3.5 w-3.5 shrink-0" /> : <Cloud className="h-3.5 w-3.5 shrink-0" />}
                        <span className="truncate">{acc.displayName || acc.email}</span>
                      </span>
                      <span className="shrink-0 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-400 capitalize">
                        {acc.status}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
                      <span>Used</span>
                      <span className="tabular-nums text-[var(--text-secondary)]">
                        {formatBytes(acc.storageAccount?.usedBytes)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
                      <span>Available</span>
                      <span className="tabular-nums text-[var(--text-secondary)]">
                        {acc.provider === 's3' && acc.storageAccount?.availableBytes === null
                          ? 'Unlimited'
                          : formatBytes(acc.storageAccount?.availableBytes)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Quick Upload Modal */}
      <DummyModal open={uploadOpen} title="Upload Files" description="Stream directly to your connected storage." onClose={() => setUploadOpen(false)}>
        <form onSubmit={handleUploadSubmit} className="grid gap-4">
          <label className="grid cursor-pointer gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--elevated-bg)] p-6 text-center transition-colors hover:border-[var(--text-secondary)]">
            <Upload className="mx-auto h-6 w-6 text-[var(--text-secondary)]" />
            <span className="text-xs font-medium text-[var(--text-primary)]">Click to choose files</span>
            <Input
              type="file"
              className="sr-only"
              multiple
              onChange={(e) => setSelectedFiles(Array.from(e.target.files ?? []))}
            />
          </label>
          <label className="grid gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
            Target Storage Account
            <select
              className="sd-input h-9 rounded-lg px-2.5 text-xs"
              value={selectedTargetAccountId}
              onChange={(e) => setSelectedTargetAccountId(e.target.value)}
            >
              <option value="">Automatic (Default)</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.email || acc.displayName || acc.id}
                </option>
              ))}
            </select>
          </label>
          {selectedFiles.length > 0 && (
            <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--elevated-bg)] p-2.5 text-xs">
              {selectedFiles.map((file, idx) => (
                <div key={`${file.name}-${idx}`} className="flex items-center justify-between gap-2">
                  <span className="truncate text-[var(--text-primary)]">{file.name}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedFiles((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-[var(--text-muted)] hover:text-rose-400"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setUploadOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={selectedFiles.length === 0}>Upload</Button>
          </div>
        </form>
      </DummyModal>

      {/* Quick Folder Modal */}
      <DummyModal open={folderOpen} title="New Folder" description="Create a virtual folder." onClose={() => setFolderOpen(false)}>
        <form onSubmit={handleCreateFolder} className="grid gap-4">
          <label className="grid gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
            Folder Name
            <Input value={folderName} onChange={(e) => setFolderName(e.target.value)} placeholder="Project Assets" required />
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setFolderOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm">Create</Button>
          </div>
        </form>
      </DummyModal>
    </div>
  )
}

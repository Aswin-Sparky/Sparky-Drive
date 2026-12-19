import { useEffect, useState } from 'react'
import {
  History,
  Clock,
  Plus,
  Trash2,
  RefreshCw,
  Folder,
  FileText,
  Download,
  AlertTriangle,
  Move,
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { PageHeader } from '@/components/drive/PageHeader'
import { apiFetch, formatDate } from '@/lib/api'
import { cn } from '@/lib/utils'

type AuditLog = {
  id: string
  action: string
  entityType: string
  entityId: string | null
  metadata: any
  createdAt: string
}

export function ActivityLogPage() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function loadLogs() {
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch<{ logs: AuditLog[] }>('/audit-logs')
      setLogs(data.logs)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load activity logs')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLogs().catch(() => undefined)
  }, [])

  function getActionBadge(action: string) {
    const act = action.toUpperCase()
    if (act.includes('CREATE') || act.includes('UPLOAD')) {
      return { bg: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400', icon: Plus, label: action.replace(/_/g, ' ') }
    }
    if (act.includes('DELETE') || act.includes('PERMANENT') || act.includes('TRASH')) {
      return { bg: 'border-rose-500/25 bg-rose-500/10 text-rose-400', icon: Trash2, label: action.replace(/_/g, ' ') }
    }
    if (act.includes('RESTORE') || act.includes('SYNC')) {
      return { bg: 'border-amber-500/25 bg-amber-500/10 text-amber-400', icon: RefreshCw, label: action.replace(/_/g, ' ') }
    }
    if (act.includes('MOVE')) {
      return { bg: 'border-sky-500/25 bg-sky-500/10 text-sky-400', icon: Move, label: action.replace(/_/g, ' ') }
    }
    if (act.includes('DOWNLOAD')) {
      return { bg: 'border-sky-500/25 bg-sky-500/10 text-sky-400', icon: Download, label: action.replace(/_/g, ' ') }
    }
    return { bg: 'border-[var(--border-default)] bg-[var(--elevated-bg)] text-[var(--text-secondary)]', icon: History, label: action.replace(/_/g, ' ') }
  }

  function formatBytesLocal(bytes: number) {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  function renderMetadata(metadata: any) {
    if (!metadata) return null
    let parsed = metadata
    if (typeof metadata === 'string') {
      try {
        parsed = JSON.parse(metadata)
      } catch {
        return <span className="text-xs text-[var(--text-muted)]">{metadata}</span>
      }
    }
    if (typeof parsed !== 'object') {
      return <span className="text-xs text-[var(--text-muted)]">{String(parsed)}</span>
    }

    const parts: string[] = []
    if (parsed.name) parts.push(`Name: ${parsed.name}`)
    if (parsed.fileName) parts.push(`File: ${parsed.fileName}`)
    if (parsed.folderName) parts.push(`Folder: ${parsed.folderName}`)
    if (parsed.count !== undefined) parts.push(`Count: ${parsed.count}`)
    if (parsed.sizeBytes !== undefined) {
      parts.push(`Size: ${formatBytesLocal(Number(parsed.sizeBytes))}`)
    }

    if (parts.length > 0) {
      return <span className="text-xs text-[var(--text-secondary)]">{parts.join(' · ')}</span>
    }
    return <span className="font-mono text-[11px] text-[var(--text-muted)]">{JSON.stringify(parsed)}</span>
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Activity Log"
        description="View audit trails and file activities in your Sparky's Drive workspace."
      />

      {error && (
        <div className="flex items-center gap-2.5 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <p className="font-medium">{error}</p>
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="border-b border-[var(--border-subtle)] bg-[var(--elevated-bg)] px-5 py-3.5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <History className="h-4 w-4 text-[var(--text-secondary)]" />
            Recent Activity Trail
          </h2>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-[var(--text-muted)]">
              <RefreshCw className="mb-2 h-6 w-6 animate-spin text-[var(--text-secondary)]" />
              <p className="text-xs">Loading activity logs...</p>
            </div>
          ) : logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-[var(--text-muted)]">
              <History className="mb-2.5 h-9 w-9" />
              <p className="text-sm font-semibold text-[var(--text-primary)]">No activity yet</p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">Actions you perform on your folders and files will appear here.</p>
            </div>
          ) : (
            logs.map((log) => {
              const badge = getActionBadge(log.action)
              const EntityIcon = log.entityType === 'folder' ? Folder : FileText

              return (
                <div key={log.id} className="flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-[var(--elevated-bg)]/50 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border', badge.bg)}>
                      <badge.icon className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md border border-[var(--border-default)] bg-[var(--elevated-bg)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                          {badge.label}
                        </span>
                        <div className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
                          <EntityIcon className="h-3.5 w-3.5" />
                          <span>{log.entityType}</span>
                        </div>
                      </div>
                      <div className="mt-1.5">{renderMetadata(log.metadata)}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 self-end text-xs tabular-nums text-[var(--text-muted)] sm:self-center">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{formatDate(log.createdAt)}</span>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </Card>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Clock, FileText, FolderOpen, History } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { FileIcon } from '@/components/drive/FileIcon'
import { MetricCard } from '@/components/drive/MetricCard'
import { PageHeader } from '@/components/drive/PageHeader'
import { apiFetch, formatBytes, formatDate } from '@/lib/api'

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

type AuditLog = {
  id: string
  action: string
  entityType: string
  createdAt: string
}

function mimeToKind(mimeType: string): 'image' | 'video' | 'pdf' | 'doc' {
  if (mimeType.startsWith('image/')) return 'image'
  if (mimeType.startsWith('video/')) return 'video'
  if (mimeType.includes('pdf')) return 'pdf'
  return 'doc'
}

export function RecentPage() {
  const navigate = useNavigate()
  const [files, setFiles] = useState<BackendFile[]>([])
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      apiFetch<{ files: BackendFile[] }>('/files').catch(() => ({ files: [] })),
      apiFetch<{ logs: AuditLog[] }>('/audit-logs').catch(() => ({ logs: [] })),
    ])
      .then(([fileData, logData]) => {
        setFiles(fileData.files)
        setLogs(logData.logs.slice(0, 5))
      })
      .finally(() => setLoading(false))
  }, [])

  const totalSizeBytes = files.reduce((acc, file) => acc + Number(file.sizeBytes || 0), 0)

  return (
    <div className="space-y-5">
      <PageHeader title="Recent" description="Latest uploaded files and workspace activity." />

      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Recent Files" value={String(files.length)} icon={FileText} />
        <MetricCard label="Recent Events" value={String(logs.length)} icon={History} />
        <MetricCard label="Total Volume" value={formatBytes(String(totalSizeBytes))} icon={Clock} />
      </div>

      <Card className="p-5">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">Latest Activity</h2>
        <div className="mt-3.5 divide-y divide-[var(--border-subtle)]">
          {logs.length === 0 ? (
            <p className="py-4 text-xs text-[var(--text-muted)]">No recent activity recorded yet.</p>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                <span className="font-medium text-[var(--text-primary)]">
                  {log.action.replace(/_/g, ' ')} <span className="text-[var(--text-muted)]">({log.entityType})</span>
                </span>
                <span className="tabular-nums text-[var(--text-muted)]">{formatDate(log.createdAt)}</span>
              </div>
            ))
          )}
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">Recent Files</h2>
        <div className="mt-3.5 divide-y divide-[var(--border-subtle)]">
          {loading && files.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--text-muted)]">Loading recent files...</p>
          ) : files.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--text-muted)]">No files uploaded yet.</p>
          ) : (
            files.slice(0, 20).map((file) => (
              <div
                key={file.id}
                onClick={() => navigate(file.folderId ? `/all-files?folderId=${file.folderId}` : '/all-files')}
                className="flex items-center justify-between gap-3 rounded-lg px-2 py-2.5 -mx-2 transition-colors hover:bg-[var(--elevated-bg)]/60 cursor-pointer"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <FileIcon kind={mimeToKind(file.mimeType)} />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-[var(--text-primary)]">{file.name}</p>
                    <p className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                      {file.folder?.name ? (
                        <span className="inline-flex items-center gap-1">
                          <FolderOpen className="h-3 w-3 text-amber-400" />
                          {file.folder.name}
                        </span>
                      ) : (
                        <span>All Files</span>
                      )}
                      <span>·</span>
                      <span>{file.connectedAccount?.email ?? 'Connected Drive'}</span>
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xs font-medium tabular-nums text-[var(--text-primary)]">{formatBytes(file.sizeBytes)}</p>
                  <p className="text-[11px] tabular-nums text-[var(--text-muted)]">{formatDate(file.createdAt)}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  )
}

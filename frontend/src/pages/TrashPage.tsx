import { useEffect, useState } from 'react'
import { RotateCcw, Trash2, ShieldAlert, FileText, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { PageHeader } from '@/components/drive/PageHeader'
import { apiFetch, formatBytes } from '@/lib/api'
import { cn } from '@/lib/utils'

type TrashFile = {
  id: string
  name: string
  mimeType: string
  sizeBytes: string
  provider: string
  deletedAt: string
  connectedAccount: {
    email: string
    provider: string
  }
}

export function TrashPage() {
  const [files, setFiles] = useState<TrashFile[]>([])
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('')

  async function loadTrash() {
    setLoading(true)
    try {
      const data = await apiFetch<{ files: TrashFile[] }>('/files/trash')
      setFiles(data.files)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to load trash')
      setMessageType('error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTrash().catch(() => undefined)
  }, [])

  function toggleSelect(id: string) {
    const next = new Set(selectedIds)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelectedIds(next)
  }

  function toggleSelectAll() {
    if (selectedIds.size === files.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(files.map((f) => f.id)))
    }
  }

  async function handleRestore(ids: string[]) {
    if (ids.length === 0) return
    setLoading(true)
    setMessage('')
    try {
      const result = await apiFetch<{ restoredIds: string[]; failed: unknown[] }>('/files/batch/restore', {
        method: 'POST',
        body: JSON.stringify({ fileIds: ids }),
      })
      const restoredIds = new Set(result.restoredIds)
      setFiles((prev) => prev.filter((f) => !restoredIds.has(f.id)))
      setSelectedIds((prev) => {
        const next = new Set(prev)
        restoredIds.forEach((id) => next.delete(id))
        return next
      })
      setMessage(
        result.failed.length > 0
          ? `Restored ${restoredIds.size} file(s). ${result.failed.length} could not be restored.`
          : `Successfully restored ${restoredIds.size} file(s).`,
      )
      setMessageType(result.failed.length > 0 ? 'error' : 'success')
      window.dispatchEvent(new Event('9drive:storage-changed'))
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to restore files')
      setMessageType('error')
    } finally {
      setLoading(false)
    }
  }

  async function handlePermanentDelete(ids: string[]) {
    if (ids.length === 0) return
    if (!confirm(`Are you sure you want to permanently delete ${ids.length} file(s)? This action cannot be undone.`)) return
    setLoading(true)
    setMessage('')
    try {
      await apiFetch('/files/batch/permanent', {
        method: 'DELETE',
        body: JSON.stringify({ fileIds: ids }),
      })
      setFiles((prev) => prev.filter((f) => !ids.includes(f.id)))
      setSelectedIds((prev) => {
        const next = new Set(prev)
        ids.forEach((id) => next.delete(id))
        return next
      })
      setMessage(`Permanently deleted ${ids.length} file(s).`)
      setMessageType('success')
      window.dispatchEvent(new Event('9drive:storage-changed'))
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to permanently delete files')
      setMessageType('error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Recycle Bin"
        description="Manage deleted files. Restore them to active folders or delete them permanently."
        actions={
          selectedIds.size > 0 ? (
            <>
              <Button variant="outline" size="sm" onClick={() => handleRestore(Array.from(selectedIds))} disabled={loading}>
                <RotateCcw className="h-3.5 w-3.5" /> Restore Selected ({selectedIds.size})
              </Button>
              <Button variant="danger" size="sm" onClick={() => handlePermanentDelete(Array.from(selectedIds))} disabled={loading}>
                <Trash2 className="h-3.5 w-3.5" /> Delete Selected ({selectedIds.size})
              </Button>
            </>
          ) : null
        }
      />

      {message ? (
        <p
          className={cn(
            'flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-medium',
            messageType === 'success'
              ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400'
              : 'border-rose-500/25 bg-rose-500/10 text-rose-400',
          )}
        >
          {messageType === 'success' ? <CheckCircle2 className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
          {message}
        </p>
      ) : null}

      <Card className="overflow-hidden">
        {files.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <Trash2 className="mb-3 h-9 w-9 text-[var(--text-muted)]" />
            <p className="text-sm font-semibold text-[var(--text-primary)]">Trash is empty</p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">Deleted files will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs font-medium text-[var(--text-muted)]">
                  <th className="w-10 p-3.5">
                    <input
                      type="checkbox"
                      checked={selectedIds.size === files.length && files.length > 0}
                      onChange={toggleSelectAll}
                      className="accent-neutral-200 cursor-pointer"
                    />
                  </th>
                  <th className="p-3.5 font-medium">Name</th>
                  <th className="p-3.5 font-medium">Account</th>
                  <th className="p-3.5 font-medium">Size</th>
                  <th className="p-3.5 font-medium">Deleted At</th>
                  <th className="p-3.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {files.map((file) => (
                  <tr key={file.id} className="transition-colors hover:bg-[var(--elevated-bg)]/60">
                    <td className="p-3.5">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(file.id)}
                        onChange={() => toggleSelect(file.id)}
                        className="accent-neutral-200 cursor-pointer"
                      />
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center gap-2.5">
                        <FileText className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                        <span className="block max-w-xs truncate font-medium text-[var(--text-primary)] sm:max-w-md" title={file.name}>
                          {file.name}
                        </span>
                      </div>
                    </td>
                    <td className="p-3.5 text-xs text-[var(--text-secondary)]">
                      {file.connectedAccount.email} ({file.provider})
                    </td>
                    <td className="p-3.5 text-xs font-medium tabular-nums text-[var(--text-primary)]">{formatBytes(file.sizeBytes)}</td>
                    <td className="p-3.5 text-xs tabular-nums text-[var(--text-muted)]">
                      {new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(file.deletedAt))}
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleRestore([file.id])} disabled={loading} title="Restore">
                          <RotateCcw className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="danger" size="icon" className="h-8 w-8" onClick={() => handlePermanentDelete([file.id])} disabled={loading} title="Delete Permanently">
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}

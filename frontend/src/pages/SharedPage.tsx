import { useEffect, useState } from 'react'
import { Clock, FileArchive, Folder, Trash2, Users, UserCheck } from 'lucide-react'
import { MetricCard } from '@/components/drive/MetricCard'
import { PageHeader } from '@/components/drive/PageHeader'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { apiFetch, formatBytes, formatDate } from '@/lib/api'
import { cn } from '@/lib/utils'

type InviteTarget = { id: string; name: string; type: 'file' | 'folder'; mimeType?: string; sizeBytes?: string }
type Invite = {
  id: string
  email: string
  role: string
  status: string
  targetType: 'file' | 'folder'
  targetId: string
  target: InviteTarget | null
  createdAt: string
  acceptedAt: string | null
  user: { id: string; name: string; email: string } | null
}

function ResourceIcon({ type }: { type: 'file' | 'folder' }) {
  return type === 'folder' ? <Folder className="h-4 w-4 text-amber-400" /> : <FileArchive className="h-4 w-4 text-sky-400" />
}

export function SharedPage() {
  const [sentInvites, setSentInvites] = useState<Invite[]>([])
  const [receivedInvites, setReceivedInvites] = useState<Invite[]>([])
  const [message, setMessage] = useState('')
  const pendingCount = sentInvites.filter((invite) => invite.status === 'pending').length
  const acceptedCount = sentInvites.filter((invite) => invite.status === 'accepted').length

  async function loadInvites() {
    const data = await apiFetch<{ sent: Invite[]; received: Invite[] }>('/invites')
    setSentInvites(data.sent)
    setReceivedInvites(data.received)
  }

  useEffect(() => {
    loadInvites().catch((error) => setMessage(error instanceof Error ? error.message : 'Failed to load shared resources'))
    window.addEventListener('9drive:invites-changed', loadInvites)
    return () => window.removeEventListener('9drive:invites-changed', loadInvites)
  }, [])

  async function revokeInvite(id: string) {
    await apiFetch(`/invites/${id}`, { method: 'DELETE' })
    await loadInvites()
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Shared" description="Files and folders shared with members or shared with you." />
      {message ? (
        <p className="rounded-lg border border-[var(--border-default)] bg-[var(--elevated-bg)] px-3.5 py-2.5 text-xs text-[var(--text-primary)]">
          {message}
        </p>
      ) : null}
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Shared Resources" value={String(sentInvites.length + receivedInvites.length)} icon={Users} />
        <MetricCard label="Accepted Members" value={String(acceptedCount)} icon={UserCheck} />
        <MetricCard label="Pending Invites" value={String(pendingCount)} icon={Clock} />
      </div>

      <Card className="p-5">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">Shared With You</h2>
        <div className="mt-4 grid gap-2.5">
          {receivedInvites.length === 0 ? (
            <p className="rounded-lg border border-[var(--border-subtle)] bg-[var(--elevated-bg)] p-4 text-xs text-[var(--text-muted)]">
              No files or folders have been shared with you yet.
            </p>
          ) : (
            receivedInvites.map((invite) => (
              <div
                key={invite.id}
                className="flex flex-col gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--elevated-bg)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <ResourceIcon type={invite.targetType} />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-[var(--text-primary)]">{invite.target?.name ?? 'Unavailable resource'}</p>
                    <p className="text-xs capitalize text-[var(--text-muted)]">
                      {invite.targetType} • {invite.role}
                      {invite.target?.sizeBytes ? ` • ${formatBytes(invite.target.sizeBytes)}` : ''}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    'w-fit rounded-md border px-2 py-0.5 text-[11px] font-medium capitalize',
                    invite.status === 'accepted'
                      ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400'
                      : 'border-amber-500/25 bg-amber-500/10 text-amber-400',
                  )}
                >
                  {invite.status}
                </span>
              </div>
            ))
          )}
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">Resources You Shared</h2>
        <div className="mt-4 grid gap-2.5">
          {sentInvites.length === 0 ? (
            <p className="rounded-lg border border-[var(--border-subtle)] bg-[var(--elevated-bg)] p-4 text-xs text-[var(--text-muted)]">
              No files or folders shared yet. Right-click a file or folder in All Files to invite members.
            </p>
          ) : (
            sentInvites.map((invite) => (
              <div
                key={invite.id}
                className="flex flex-col gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--elevated-bg)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <ResourceIcon type={invite.targetType} />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-[var(--text-primary)]">{invite.target?.name ?? 'Unavailable resource'}</p>
                    <p className="break-all text-xs text-[var(--text-secondary)]">Shared with {invite.email}</p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">Invited {formatDate(invite.createdAt)}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-[var(--border-default)] bg-[var(--card-bg)] px-2 py-0.5 text-[11px] font-medium capitalize text-[var(--text-secondary)]">
                    {invite.role}
                  </span>
                  <span
                    className={cn(
                      'rounded-md border px-2 py-0.5 text-[11px] font-medium capitalize',
                      invite.status === 'accepted'
                        ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400'
                        : 'border-amber-500/25 bg-amber-500/10 text-amber-400',
                    )}
                  >
                    {invite.status}
                  </span>
                  <Button variant="danger" size="sm" onClick={() => revokeInvite(invite.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                    Revoke
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  )
}

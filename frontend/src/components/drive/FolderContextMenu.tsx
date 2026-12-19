import { Copy, Edit3, FolderOpen, Scissors, Trash2, UserPlus } from 'lucide-react'
import type { FolderItem } from '@/data/drive-data'
import { cn } from '@/lib/utils'

type Props = {
  x: number
  y: number
  folder: FolderItem | null
  onClose: () => void
  onCut: () => void
  onRename: () => void
  onInvite: () => void
  onCopyLink: () => void
  onDelete: () => void
}

function MenuItem({
  icon: Icon,
  label,
  onClick,
  danger = false,
  kbd,
}: {
  icon: React.ElementType
  label: string
  onClick: () => void
  danger?: boolean
  kbd?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer',
        danger
          ? 'text-rose-400 hover:bg-rose-500/10'
          : 'text-[var(--text-secondary)] hover:bg-[var(--elevated-bg)] hover:text-[var(--text-primary)]',
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span className="flex-1 text-left">{label}</span>
      {kbd && (
        <kbd className="hidden rounded border border-[var(--border-default)] bg-[var(--elevated-bg)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)] sm:inline">
          {kbd}
        </kbd>
      )}
    </button>
  )
}

export function FolderContextMenu({ x, y, folder, onClose, onCut, onRename, onInvite, onCopyLink, onDelete }: Props) {
  if (!folder) return null
  const safeX = Math.max(12, Math.min(x, window.innerWidth - 228))
  const safeY = Math.max(12, Math.min(y, window.innerHeight - 280))

  return (
    <>
      <button className="fixed inset-0 z-40 cursor-default" aria-label="Close folder menu" onClick={onClose} />
      <div
        className="fixed z-50 w-56 overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--card-bg)] shadow-2xl shadow-black/60"
        style={
          window.innerWidth >= 640
            ? { left: safeX, top: safeY }
            : { insetInline: '0.75rem', bottom: '0.75rem', position: 'fixed' }
        }
      >
        <div className="border-b border-[var(--border-subtle)] bg-[var(--elevated-bg)] px-3 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-amber-500/30 bg-amber-500/15">
              <FolderOpen className="h-3.5 w-3.5 text-amber-400" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[var(--text-primary)]">{folder.name}</p>
              <p className="text-[10px] text-[var(--text-muted)]">Virtual folder</p>
            </div>
          </div>
        </div>

        <div className="p-1.5">
          <MenuItem icon={Copy} label="Copy Link" onClick={onCopyLink} />
          <MenuItem icon={Scissors} label="Cut" onClick={onCut} kbd="Ctrl+X" />
          <MenuItem icon={Edit3} label="Rename" onClick={onRename} />
          <MenuItem icon={UserPlus} label="Invite Member" onClick={onInvite} />
          <div className="my-1 h-px bg-[var(--border-subtle)]" />
          <MenuItem icon={Trash2} label="Delete Folder" onClick={onDelete} danger />
        </div>
      </div>
    </>
  )
}

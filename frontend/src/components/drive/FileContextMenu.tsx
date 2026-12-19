import { Copy, Download, Edit3, Eye, FolderInput, Info, Link2, Trash2, UserPlus } from 'lucide-react'
import type { FileItem } from '@/data/drive-data'
import { cn } from '@/lib/utils'

type Props = {
  x: number
  y: number
  file: FileItem | null
  onClose: () => void
  onView: () => void
  onDownload: () => void
  onRename: () => void
  onMove: () => void
  onDetails: () => void
  onShare: () => void
  onCopyLink: () => void
  onInvite: () => void
  onDelete: () => void
}

const kindColors: Record<string, string> = {
  image: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  video: 'bg-sky-500/20 text-sky-400 border-sky-500/30',
  pdf: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
  doc: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
}

const kindLabels: Record<string, string> = {
  image: 'IMG',
  video: 'VID',
  pdf: 'PDF',
  doc: 'DOC',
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

export function FileContextMenu({
  x,
  y,
  file,
  onClose,
  onView,
  onDownload,
  onRename,
  onMove,
  onDetails,
  onShare,
  onCopyLink,
  onInvite,
  onDelete,
}: Props) {
  if (!file) return null

  const safeX = Math.max(12, Math.min(x, window.innerWidth - 228))
  const safeY = Math.max(12, Math.min(y, window.innerHeight - 430))
  const kindColor = kindColors[file.kind] ?? 'bg-[var(--elevated-bg)] text-[var(--text-secondary)] border-[var(--border-default)]'
  const kindLabel = kindLabels[file.kind] ?? 'FILE'

  return (
    <>
      <button className="fixed inset-0 z-40 cursor-default" aria-label="Close file menu" onClick={onClose} />
      <div
        className="fixed z-50 w-56 overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--card-bg)] shadow-2xl shadow-black/60"
        style={
          window.innerWidth >= 640
            ? { left: safeX, top: safeY }
            : { insetInline: '0.75rem', bottom: '0.75rem', position: 'fixed' }
        }
      >
        <div className="border-b border-[var(--border-subtle)] bg-[var(--elevated-bg)] px-3 py-2.5">
          <div className="flex items-start gap-2.5">
            <span className={cn('mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-[9px] font-semibold', kindColor)}>
              {kindLabel}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[var(--text-primary)]">{file.name}</p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-[var(--text-muted)]">
                <span className="tabular-nums">{file.size}</span>
                <span>·</span>
                <span className="truncate">{file.folderName || 'All Files'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-1.5">
          <MenuItem icon={Eye} label="Preview" onClick={onView} kbd="↵" />
          <MenuItem icon={Download} label="Download" onClick={onDownload} />
          <MenuItem icon={Edit3} label="Rename" onClick={onRename} />
          <MenuItem icon={FolderInput} label="Move to Folder" onClick={onMove} />
          <MenuItem icon={Info} label="Details" onClick={onDetails} />

          <div className="my-1 h-px bg-[var(--border-subtle)]" />

          <MenuItem icon={Link2} label="Share Link" onClick={onShare} />
          <MenuItem icon={Copy} label="Copy Link" onClick={onCopyLink} kbd="Ctrl+L" />
          <MenuItem icon={UserPlus} label="Invite Member" onClick={onInvite} />

          <div className="my-1 h-px bg-[var(--border-subtle)]" />

          <MenuItem icon={Trash2} label="Delete" onClick={onDelete} danger />
        </div>
      </div>
    </>
  )
}

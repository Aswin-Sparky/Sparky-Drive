import { CalendarClock, Database, Folder, HardDrive, Mail, Tag, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatBytes, formatDate } from '@/lib/api'
import type { FileItem } from '@/data/drive-data'

function DetailRow({ icon: Icon, label, value }: { icon: typeof Tag; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--elevated-bg)] p-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">{label}</p>
        <p className="mt-1 break-words text-[13px] font-medium text-[var(--text-primary)]">{value}</p>
      </div>
    </div>
  )
}

export function FileDetailsDrawer({ open, file, onClose }: { open: boolean; file: FileItem | null; onClose: () => void }) {
  return (
    <>
      <button
        className={open ? 'fixed inset-0 z-40 bg-black/60' : 'pointer-events-none fixed inset-0 z-40 bg-black/0'}
        aria-label="Close file details"
        onClick={onClose}
      />
      <aside
        className={
          open
            ? 'fixed right-0 top-0 z-50 h-full w-full max-w-md translate-x-0 border-l border-[var(--border-default)] bg-[var(--card-bg)] shadow-2xl transition-transform duration-200'
            : 'fixed right-0 top-0 z-50 h-full w-full max-w-md translate-x-full border-l border-[var(--border-default)] bg-[var(--card-bg)] shadow-2xl transition-transform duration-200'
        }
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] p-5">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">File Details</h2>
            <p className="mt-0.5 max-w-[18rem] truncate text-xs text-[var(--text-secondary)]">{file?.name ?? 'No file selected'}</p>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose} aria-label="Close file details">
            <X className="h-4 w-4" />
          </Button>
        </div>
        {file ? (
          <div className="grid gap-2.5 p-5">
            <DetailRow icon={Tag} label="Name" value={file.name} />
            <DetailRow icon={Database} label="Size" value={file.sizeBytes ? formatBytes(file.sizeBytes) : file.size} />
            <DetailRow icon={CalendarClock} label="Uploaded At" value={file.createdAt ? formatDate(file.createdAt) : file.date} />
            <DetailRow icon={Mail} label="Google Account" value={file.accountEmail ?? file.access} />
            <DetailRow icon={HardDrive} label="Provider" value={file.accountProvider ?? 'google_drive'} />
            <DetailRow icon={Folder} label="Virtual Folder" value={file.folderName ?? 'No folder'} />
            <DetailRow icon={Tag} label="MIME Type" value={file.mimeType ?? 'Unknown'} />
          </div>
        ) : null}
      </aside>
    </>
  )
}

import { FolderOpen, MoreVertical, Star } from 'lucide-react'
import { type MouseEvent, useState } from 'react'
import { AvatarStack } from '@/components/drive/AvatarStack'
import { FileIcon } from '@/components/drive/FileIcon'
import type { FileItem } from '@/data/drive-data'
import { apiFetch } from '@/lib/api'
import { cn } from '@/lib/utils'

export function FileTable({
  files,
  mode = 'default',
  selectedFileIds = new Set<string>(),
  allSelected = false,
  onFileContextMenu,
  onToggleFile,
  onToggleAll,
}: {
  files: FileItem[]
  mode?: 'default' | 'shared' | 'recent' | 'starred' | 'archived'
  selectedFileIds?: Set<string>
  allSelected?: boolean
  onFileContextMenu?: (event: MouseEvent<HTMLElement>, file: FileItem) => void
  onToggleFile?: (file: FileItem) => void
  onToggleAll?: () => void
}) {
  const [copiedFileId, setCopiedFileId] = useState<string | null>(null)

  return (
    <div>
      {/* Mobile card view */}
      <div className="grid gap-2 sm:hidden">
        {onToggleAll ? (
          <label className="flex items-center justify-between rounded-xl border border-[var(--border-default)] bg-[var(--elevated-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--text-primary)]">
            <span>Select all files</span>
            <input type="checkbox" className="h-4 w-4 accent-neutral-200" checked={allSelected} onChange={onToggleAll} />
          </label>
        ) : null}
        {files.map((file) => {
          const selected = selectedFileIds.has(file.id ?? '')
          const meta = mode === 'archived' ? file.location : mode === 'recent' ? file.openedDate : mode === 'starred' ? file.starredDate : file.date
          return (
            <article
              key={file.id ?? file.name}
              draggable
              onDragStart={(event) => {
                event.dataTransfer.setData('text/plain', file.id ?? '')
                event.dataTransfer.effectAllowed = 'move'
              }}
              onClick={() => onToggleFile?.(file)}
              onContextMenu={(event) => onFileContextMenu?.(event, file)}
              className={cn(
                'overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--card-bg)] p-3 cursor-grab active:cursor-grabbing',
                selected && 'file-selected',
              )}
            >
              <div className="flex items-center gap-3">
                {onToggleFile ? (
                  <input
                    type="checkbox"
                    className="h-4 w-4 shrink-0 accent-neutral-200"
                    checked={selected}
                    onChange={() => onToggleFile?.(file)}
                    onClick={(event) => event.stopPropagation()}
                  />
                ) : null}
                <div className="shrink-0">
                  {mode === 'starred' ? <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> : <FileIcon kind={file.kind} />}
                </div>
                <div className="min-w-0 flex-1 overflow-hidden">
                  <h3 className="truncate text-[13px] font-medium leading-snug text-[var(--text-primary)]" title={file.name}>
                    {file.name}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                    <span>{meta}</span>
                    <span>·</span>
                    <span className="tabular-nums">{file.size}</span>
                    {file.folderName && (
                      <>
                        <span>·</span>
                        <span className="flex items-center gap-0.5 text-[var(--text-secondary)]">
                          <FolderOpen className="h-3 w-3" />
                          {file.folderName}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <button
                  className="-mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--elevated-bg)] hover:text-[var(--text-primary)]"
                  onClick={(event) => {
                    event.stopPropagation()
                    onFileContextMenu?.(event, file)
                  }}
                  aria-label={`Open ${file.name} menu`}
                >
                  <MoreVertical className="h-4 w-4" />
                </button>
              </div>
            </article>
          )
        })}
      </div>

      {/* Desktop table view */}
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[760px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] text-xs font-medium text-[var(--text-muted)]">
              <th className="w-9 py-2.5 pl-1">
                {onToggleAll ? (
                  <input type="checkbox" className="h-3.5 w-3.5 accent-neutral-200 cursor-pointer" checked={allSelected} onChange={onToggleAll} />
                ) : null}
              </th>
              <th className="py-2.5 font-medium">Name</th>
              {mode === 'default' ? <th className="py-2.5 font-medium">Folder</th> : null}
              {mode === 'shared' ? <th className="py-2.5 font-medium">Owner</th> : null}
              {mode === 'recent' ? <th className="py-2.5 font-medium">Last Opened</th> : null}
              {mode === 'starred' ? <th className="py-2.5 font-medium">Starred On</th> : null}
              {mode === 'archived' ? <th className="py-2.5 font-medium">Archived Date</th> : null}
              {mode === 'archived' ? <th className="py-2.5 font-medium">Original Location</th> : <th className="py-2.5 font-medium">Last Modified</th>}
              <th className="py-2.5 font-medium">Size</th>
              <th className="py-2.5 font-medium">Access</th>
              <th className="py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {files.map((file) => {
              const selected = selectedFileIds.has(file.id ?? '')
              return (
                <tr
                  key={file.id ?? file.name}
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.setData('text/plain', file.id ?? '')
                    event.dataTransfer.effectAllowed = 'move'
                  }}
                  onContextMenu={(event) => onFileContextMenu?.(event, file)}
                  onClick={() => onToggleFile?.(file)}
                  className={cn(
                    'group transition-colors hover:bg-[var(--elevated-bg)]/60 cursor-grab active:cursor-grabbing',
                    selected && 'file-selected',
                  )}
                >
                  <td className="py-2.5 pl-1">
                    {onToggleFile ? (
                      <input
                        type="checkbox"
                        className="h-3.5 w-3.5 accent-neutral-200 cursor-pointer"
                        checked={selected}
                        onChange={() => onToggleFile?.(file)}
                        onClick={(event) => event.stopPropagation()}
                      />
                    ) : null}
                  </td>
                  <td className="py-2.5 font-medium text-[var(--text-primary)]">
                    <span className="flex min-w-0 items-center gap-2.5">
                      {mode === 'starred' ? <Star className="h-4 w-4 shrink-0 fill-amber-400 text-amber-400" /> : <FileIcon kind={file.kind} />}
                      <span className="truncate max-w-[200px] lg:max-w-[280px]" title={file.name}>
                        {file.name}
                      </span>
                    </span>
                  </td>
                  {mode === 'default' ? (
                    <td className="py-2.5 text-[var(--text-secondary)]">
                      {file.folderName ? (
                        <span className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--elevated-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                          <FolderOpen className="h-3 w-3 shrink-0 text-amber-400" />
                          <span className="truncate max-w-[120px]">{file.folderName}</span>
                        </span>
                      ) : (
                        <span className="text-xs text-[var(--text-muted)]">—</span>
                      )}
                    </td>
                  ) : null}
                  {mode === 'shared' ? <td className="py-2.5 text-[var(--text-secondary)]">{file.owner}</td> : null}
                  {mode === 'recent' ? <td className="py-2.5 text-[var(--text-secondary)]">{file.openedDate}</td> : null}
                  {mode === 'starred' ? <td className="py-2.5 text-[var(--text-secondary)]">{file.starredDate}</td> : null}
                  {mode === 'archived' ? <td className="py-2.5 text-[var(--text-secondary)]">{file.archivedDate}</td> : null}
                  <td className="py-2.5 tabular-nums text-xs text-[var(--text-secondary)]">
                    {mode === 'archived' ? file.location : file.date}
                  </td>
                  <td className="py-2.5 tabular-nums text-xs text-[var(--text-secondary)]">{file.size}</td>
                  <td className="py-2.5 text-xs text-[var(--text-secondary)]">
                    <span className="flex items-center gap-2">
                      <AvatarStack count={file.shared} />
                      <span className="truncate max-w-[160px]">{file.access}</span>
                    </span>
                  </td>
                  <td className="py-2.5 pr-1 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <div className="flex gap-1.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                        <button
                          title="Copy Link"
                          onClick={async (event) => {
                            event.stopPropagation()
                            try {
                              const data = await apiFetch<{ url: string | null }>(`/files/${file.id}/view-url`)
                              if (data.url) {
                                await navigator.clipboard.writeText(data.url)
                                setCopiedFileId(file.id ?? null)
                                setTimeout(() => setCopiedFileId(null), 2000)
                              } else {
                                const shareData = await apiFetch<{ url: string }>(`/files/${file.id}/share`, { method: 'POST' })
                                await navigator.clipboard.writeText(shareData.url)
                                setCopiedFileId(file.id ?? null)
                                setTimeout(() => setCopiedFileId(null), 2000)
                              }
                            } catch {
                              // ignore
                            }
                          }}
                          className={cn(
                            'inline-flex h-7 items-center justify-center rounded-md border px-2 text-[11px] font-medium transition-colors cursor-pointer',
                            copiedFileId === file.id
                              ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400'
                              : 'border-[var(--border-default)] bg-[var(--elevated-bg)] text-[var(--text-primary)] hover:bg-[var(--elevated-hover)]',
                          )}
                        >
                          {copiedFileId === file.id ? 'Copied' : 'Copy Link'}
                        </button>
                        <button
                          title="Move File"
                          onClick={(event) => {
                            event.stopPropagation()
                            window.dispatchEvent(new CustomEvent('9drive:open-move-modal', { detail: file }))
                          }}
                          className="inline-flex h-7 items-center justify-center rounded-md border border-[var(--border-default)] bg-[var(--elevated-bg)] px-2 text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--elevated-hover)] hover:text-[var(--text-primary)] cursor-pointer"
                        >
                          Move
                        </button>
                      </div>
                      <button
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--elevated-bg)] hover:text-[var(--text-primary)] cursor-pointer"
                        onClick={(event) => {
                          event.stopPropagation()
                          onFileContextMenu?.(event, file)
                        }}
                        aria-label={`Open ${file.name} menu`}
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

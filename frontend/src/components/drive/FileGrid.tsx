import { MoreVertical } from 'lucide-react'
import type { MouseEvent } from 'react'
import { Card } from '@/components/ui/card'
import { FileIcon } from '@/components/drive/FileIcon'
import type { FileItem } from '@/data/drive-data'
import { cn } from '@/lib/utils'

export type FileSizeScale = 'xs' | 'sm' | 'md' | 'lg'

const scaleConfig: Record<FileSizeScale, {
  grid: string
  card: string
  checkbox: string
  menuBtn: string
  iconShell: string
  icon: string
  title: string
  date: string
  tagsShell: string
  tag: string
  mtCard: string
}> = {
  xs: {
    grid: 'grid-cols-3 sm:grid-cols-4 xl:grid-cols-6 gap-2',
    card: 'p-2.5',
    checkbox: 'h-3.5 w-3.5',
    menuBtn: '-mr-1.5 -mt-1.5 h-6 w-6',
    iconShell: 'h-10 w-10 mt-1',
    icon: 'h-5 w-5 p-1',
    title: 'text-[11px] min-h-7 mt-2',
    date: 'text-[10px] mt-0.5',
    tagsShell: 'mt-1.5 gap-1',
    tag: 'px-1.5 py-0.5 text-[9px]',
    mtCard: 'mt-2',
  },
  sm: {
    grid: 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2.5',
    card: 'p-3',
    checkbox: 'h-4 w-4',
    menuBtn: '-mr-1.5 -mt-1.5 h-7 w-7',
    iconShell: 'h-12 w-12 mt-2',
    icon: 'h-7 w-7 p-1.5',
    title: 'text-xs min-h-8 mt-2.5',
    date: 'text-[10px] mt-1',
    tagsShell: 'mt-2 gap-1.5',
    tag: 'px-2 py-0.5 text-[10px]',
    mtCard: 'mt-2.5',
  },
  md: {
    grid: 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4',
    card: 'p-4',
    checkbox: 'h-4 w-4',
    menuBtn: '-mr-1.5 -mt-1.5 h-8 w-8',
    iconShell: 'h-14 w-14 sm:h-16 sm:w-16 mt-3',
    icon: 'h-8 w-8 rounded-lg p-1.5 sm:h-9 sm:w-9',
    title: 'line-clamp-2 min-h-9 text-[13px] font-medium mt-3.5',
    date: 'mt-1.5 truncate text-[11px] text-[var(--text-muted)]',
    tagsShell: 'mt-2.5 flex flex-wrap justify-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)]',
    tag: 'rounded-md border border-[var(--border-subtle)] bg-[var(--elevated-bg)] px-2 py-0.5',
    mtCard: 'mt-3',
  },
  lg: {
    grid: 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5',
    card: 'p-5',
    checkbox: 'h-4.5 w-4.5',
    menuBtn: '-mr-2 -mt-2 h-9 w-9',
    iconShell: 'h-20 w-20 sm:h-24 sm:w-24 mt-4',
    icon: 'h-12 w-12 rounded-xl p-2.5 sm:h-14 sm:w-14',
    title: 'line-clamp-2 min-h-11 text-sm font-semibold mt-4 sm:text-base',
    date: 'mt-1.5 truncate text-xs text-[var(--text-muted)]',
    tagsShell: 'mt-3 flex flex-wrap justify-center gap-2 text-xs font-medium text-[var(--text-secondary)]',
    tag: 'rounded-md border border-[var(--border-subtle)] bg-[var(--elevated-bg)] px-2.5 py-1',
    mtCard: 'mt-4',
  },
}

export function FileGrid({
  files,
  selectedFileIds = new Set<string>(),
  sizeScale = 'md',
  onFileContextMenu,
  onToggleFile,
}: {
  files: FileItem[]
  selectedFileIds?: Set<string>
  sizeScale?: FileSizeScale
  onFileContextMenu?: (event: MouseEvent<HTMLElement>, file: FileItem) => void
  onToggleFile?: (file: FileItem) => void
}) {
  const cfg = scaleConfig[sizeScale]
  return (
    <div className={cn('grid', cfg.grid)}>
      {files.map((file) => {
        const selected = selectedFileIds.has(file.id ?? '')
        return (
          <Card
            key={file.id ?? file.name}
            draggable
            onDragStart={(event) => {
              event.dataTransfer.setData('text/plain', file.id ?? '')
              event.dataTransfer.effectAllowed = 'move'
            }}
            onClick={() => onToggleFile?.(file)}
            onContextMenu={(event) => onFileContextMenu?.(event, file)}
            className={cn(
              'relative cursor-grab active:cursor-grabbing overflow-hidden transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--elevated-bg)]/50',
              selected && 'file-selected',
              cfg.card,
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <input
                type="checkbox"
                className={cn('shrink-0 accent-neutral-200 cursor-pointer', cfg.checkbox)}
                checked={selected}
                onChange={() => onToggleFile?.(file)}
                onClick={(event) => event.stopPropagation()}
              />
              <button
                className={cn(
                  'flex shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--elevated-bg)] hover:text-[var(--text-primary)] cursor-pointer',
                  cfg.menuBtn,
                )}
                onClick={(event) => {
                  event.stopPropagation()
                  onFileContextMenu?.(event, file)
                }}
                aria-label={`Open ${file.name} menu`}
              >
                <MoreVertical className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-1 flex justify-center">
              <div className={cn('flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--elevated-bg)]', cfg.iconShell)}>
                <FileIcon kind={file.kind} className={cfg.icon} />
              </div>
            </div>

            <div className={cn('min-w-0 text-center', cfg.mtCard)}>
              <h3 className={cn('line-clamp-2 text-[var(--text-primary)]', cfg.title)} title={file.name}>
                {file.name}
              </h3>
              <p className={cfg.date}>{file.date}</p>
              <div className={cn('flex flex-wrap justify-center text-[var(--text-secondary)]', cfg.tagsShell)}>
                <span className={cn('rounded-md border border-[var(--border-subtle)] bg-[var(--elevated-bg)] tabular-nums', cfg.tag)}>
                  {file.size}
                </span>
                <span className={cn('max-w-full truncate rounded-md border border-[var(--border-subtle)] bg-[var(--elevated-bg)]', cfg.tag)}>
                  {file.access}
                </span>
              </div>
            </div>
          </Card>
        )
      })}
    </div>
  )
}

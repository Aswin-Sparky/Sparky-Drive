import { MoreVertical } from 'lucide-react'
import type { MouseEvent } from 'react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { FolderItem } from '@/data/drive-data'
import { FolderVisual } from '@/components/drive/FolderVisual'

export type FolderSizeScale = 'xs' | 'sm' | 'md' | 'lg'

const scaleConfig: Record<FolderSizeScale, {
  grid: string
  card: string
  icon: string
  title: string
  sub: string
}> = {
  xs: {
    grid: 'grid-cols-3 sm:grid-cols-4 xl:grid-cols-6 gap-2',
    card: 'min-h-24 p-2.5',
    icon: 'h-8 w-8',
    title: 'text-[11px] mt-2',
    sub: 'text-[10px] mt-0.5',
  },
  sm: {
    grid: 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2.5',
    card: 'min-h-28 p-3',
    icon: 'h-9 w-9',
    title: 'text-xs mt-2',
    sub: 'text-[10px] mt-0.5',
  },
  md: {
    grid: 'grid-cols-2 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4',
    card: 'min-h-32 p-4 sm:min-h-36 sm:p-5',
    icon: 'h-12 w-12 sm:h-14 sm:w-14',
    title: 'text-[13px] mt-3 sm:text-sm',
    sub: 'text-[11px] mt-1',
  },
  lg: {
    grid: 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4',
    card: 'min-h-44 p-5 sm:min-h-48 sm:p-6',
    icon: 'h-16 w-16 sm:h-20 sm:w-20',
    title: 'text-sm mt-3.5 sm:text-base',
    sub: 'text-xs mt-1',
  },
}

export function FolderGrid({
  items,
  mobileTwoColumns = false,
  sizeScale = 'md',
  onFolderMenu,
  onFolderOpen,
  onDropItem,
}: {
  items: FolderItem[]
  mobileTwoColumns?: boolean
  sizeScale?: FolderSizeScale
  onFolderMenu?: (event: MouseEvent<HTMLElement>, folder: FolderItem) => void
  onFolderOpen?: (folder: FolderItem) => void
  onDropItem?: (fileId: string, folderId: string) => void
}) {
  const cfg = scaleConfig[sizeScale]
  return (
    <div className={cn('mt-4 grid', cfg.grid, mobileTwoColumns && sizeScale === 'md' && 'grid-cols-2')}>
      {items.map((folder) => (
        <Card
          key={folder.id || folder.name}
          onClick={() => onFolderOpen?.(folder)}
          onContextMenu={(event) => onFolderMenu?.(event, folder)}
          onDragOver={(event) => {
            event.preventDefault()
            event.dataTransfer.dropEffect = 'move'
          }}
          onDragEnter={(event) => {
            event.currentTarget.classList.add('border-[var(--border-strong)]', 'bg-[var(--elevated-bg)]')
          }}
          onDragLeave={(event) => {
            event.currentTarget.classList.remove('border-[var(--border-strong)]', 'bg-[var(--elevated-bg)]')
          }}
          onDrop={(event) => {
            event.preventDefault()
            event.currentTarget.classList.remove('border-[var(--border-strong)]', 'bg-[var(--elevated-bg)]')
            const fileId = event.dataTransfer.getData('text/plain')
            if (fileId && folder.id) onDropItem?.(fileId, folder.id)
          }}
          className={cn(
            'group relative flex cursor-pointer flex-col items-center justify-center transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--elevated-bg)]/50',
            cfg.card,
          )}
        >
          <button
            className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--elevated-bg)] hover:text-[var(--text-primary)] sm:right-2.5 sm:top-2.5 cursor-pointer"
            onClick={(event) => {
              event.stopPropagation()
              onFolderMenu?.(event, folder)
            }}
            aria-label={`Open ${folder.name} menu`}
          >
            <MoreVertical className="h-4 w-4" />
          </button>
          <FolderVisual folder={folder} className={cn('transition-transform group-hover:scale-105', cfg.icon)} />
          <h2 className={cn('line-clamp-2 text-center font-medium leading-tight text-[var(--text-primary)]', cfg.title)}>
            {folder.name}
          </h2>
          <p className={cn('line-clamp-1 text-center text-[var(--text-muted)]', cfg.sub)}>{folder.updated}</p>
        </Card>
      ))}
    </div>
  )
}

import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function DummyModal({ open, title, description, children, onClose, className }: { open: boolean; title: string; description: string; children: ReactNode; onClose: () => void; className?: string }) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button className="absolute inset-0 bg-black/75 backdrop-blur-xs" aria-label="Close modal" onClick={onClose} />
      <div className={cn('relative max-h-[calc(100dvh-2rem)] w-full overflow-y-auto rounded-t-2xl border border-[var(--border-default)] bg-[var(--card-bg)] text-[var(--text-primary)] p-5 shadow-2xl shadow-black/60 sm:max-w-md sm:rounded-xl', className)}>
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-3.5">
          <div className="min-w-0">
            <h2 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">{title}</h2>
            {description ? <p className="mt-1 text-xs text-[var(--text-secondary)]">{description}</p> : null}
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" aria-label="Close modal" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  )
}

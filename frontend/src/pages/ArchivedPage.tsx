import { Archive } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { PageHeader } from '@/components/drive/PageHeader'

export function ArchivedPage() {
  return (
    <div className="space-y-5">
      <PageHeader title="Archived" description="Older files kept out of the active workspace." />
      <Card className="p-10 text-center">
        <Archive className="mx-auto h-8 w-8 text-[var(--text-muted)]" />
        <h2 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">No archived files</h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">Archived items will appear here when moved out of active folders.</p>
      </Card>
    </div>
  )
}

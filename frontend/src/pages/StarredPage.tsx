import { Star } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { PageHeader } from '@/components/drive/PageHeader'

export function StarredPage() {
  return (
    <div className="space-y-5">
      <PageHeader title="Starred" description="Pinned files for quick access." />
      <Card className="p-10 text-center">
        <Star className="mx-auto h-8 w-8 text-[var(--text-muted)]" />
        <h2 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">No starred files yet</h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">Files you star for quick access will appear here.</p>
      </Card>
    </div>
  )
}

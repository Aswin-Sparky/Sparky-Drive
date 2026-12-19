import { cn } from '@/lib/utils'

export function BrandLogo({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--border-default)] bg-white p-0.5',
        className,
      )}
    >
      <img
        src="/sparkys-drive-logo.png"
        alt="Sparky's Drive logo"
        className="h-full w-full rounded-[5px] object-cover"
      />
    </div>
  )
}

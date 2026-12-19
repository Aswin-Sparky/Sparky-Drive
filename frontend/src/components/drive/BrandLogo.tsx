import { cn } from '@/lib/utils'

export function BrandLogo({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 ring-1 ring-blue-200/80 shadow-md shadow-blue-500/15',
        className,
      )}
    >
      <img
        src="/sparkys-drive-logo.png"
        alt="Sparky's Drive logo"
        className="h-full w-full rounded-[10px] object-cover"
      />
    </div>
  )
}

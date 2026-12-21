import { cn } from '@/lib/utils/cn'

export function Tag({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'ui-label inline-flex items-center gap-1 rounded-full border border-[var(--color-border-strong)] px-2.5 py-1 text-[var(--color-fg-muted)]',
        className,
      )}
    >
      {children}
    </span>
  )
}

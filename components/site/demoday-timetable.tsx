import { cn } from '@/lib/utils/cn'
import type { DemodayScheduleItem } from '@/lib/demoday/queries'

/**
 * 데모데이 타임테이블. 데모데이 본편과 참관 신청 페이지가 함께 쓴다.
 * 쉬는 시간은 한 단계 낮춰 적어 IR 피칭 세 부가 먼저 눈에 들어오게 한다.
 */
export function DemodayTimetable({
  schedule,
  compact,
  className,
}: {
  schedule: DemodayScheduleItem[]
  compact?: boolean
  className?: string
}) {
  return (
    <ol className={cn('font-display', !compact && 'card p-3 sm:p-4', className)}>
      {schedule.map((s, i) => {
        const quiet = /인터미션|등록|휴식/.test(s.label)
        const pitch = s.label.includes('IR')
        return (
          <li
            key={`${s.time}-${i}`}
            className={cn(
              'flex items-baseline gap-5',
              compact ? 'py-1.5 text-sm' : 'rounded-xl px-4 py-3.5 sm:gap-10',
              !compact && pitch && 'bg-accent/20',
            )}
          >
            <span
              className={cn(
                'shrink-0 tabular-nums',
                compact ? 'w-24' : 'w-28 text-[0.9375rem] sm:text-base',
                quiet ? 'text-fg-muted' : 'text-fg-subtle',
              )}
            >
              {s.time.replace('-', '~')}
            </span>
            <span
              className={cn(
                'min-w-0',
                !compact && 'text-base sm:text-lg',
                quiet ? 'text-fg-muted' : 'text-fg-primary font-semibold tracking-tight',
              )}
            >
              {s.label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

import Link from 'next/link'
import type { Route } from 'next'
import type { ClubSession } from '@/lib/portal/queries'
import { isPastDue, isUpcoming } from '@/lib/portal/deadline'
import { formatKstDay } from '@/lib/utils/format-date'

/**
 * 세션 목록. 포털 홈(정규 세션)과 종류별 페이지가 같은 줄 모양을 쓴다.
 * title이 null이면 페이지 제목이 이미 종류를 말해주고 있다는 뜻이다.
 */
export function SessionList({
  title,
  sessions,
  isExec,
}: {
  title: string | null
  sessions: ClubSession[]
  isExec: boolean
}) {
  if (sessions.length === 0) return null
  // 시작 시각이 가장 이른 예정 회차. 목록 순서는 sort_order라 앞에서부터
  // 고르면 다음 회차가 아닐 수 있다.
  const next = sessions
    .filter((s) => s.is_published && isUpcoming(s.event_date))
    .sort((a, b) => Date.parse(a.event_date!) - Date.parse(b.event_date!))[0]
  return (
    <section className={title ? 'mt-10' : 'mt-6'}>
      {title && (
        <h2 className="font-display text-fg-primary text-lg font-bold tracking-tight">{title}</h2>
      )}
      <ul className={`card divide-border divide-y overflow-hidden ${title ? 'mt-3' : ''}`}>
        {sessions.map((s) => (
          <li key={s.id}>
            <Link
              href={`/members/sessions/${s.id}` as Route}
              className="flex items-baseline gap-4 px-5 py-4 transition-colors hover:bg-white/[0.04]"
            >
              {s.week !== null && (
                <span className="ui-meta text-fg-muted w-12 shrink-0 whitespace-nowrap">{s.week}주차</span>
              )}
              {/* 폰에서는 표식이 제목 폭을 잠식해 제목이 여러 줄로 접힌다.
                  좁은 화면에서만 제목 아래 한 줄로 내린다. */}
              <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1.5">
                <span className="font-display text-fg-primary w-full text-base font-semibold tracking-tight sm:w-auto">
                  {s.title}
                </span>
                {s.id === next?.id && <span className="badge badge-accent">다음 세션</span>}
                {!s.is_published && isExec && <span className="badge">초안</span>}
                {/* 제출 칸이 세션 상세 안에만 있으면 낼 것이 있는지 목록에서
                    알 수 없다. 마감 전인 회차만 표시한다. */}
                {s.allow_submissions && !isPastDue(s.submission_due) && (
                  <span className="badge">제출</span>
                )}
                {s.post_due && !isPastDue(s.post_due) && <span className="badge">과제</span>}
              </span>
              {s.event_date && (
                <span className="ui-meta text-fg-muted ml-auto shrink-0">
                  {formatKstDay(s.event_date)}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

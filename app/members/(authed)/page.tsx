import Link from 'next/link'
import type { Route } from 'next'
import { redirect } from 'next/navigation'
import { getSiteConfig } from '@/lib/data/site-config'
import { getPortalIdentity } from '@/lib/portal/auth'
import {
  getNotices,
  getSessions,
  SESSION_KINDS,
  SESSION_KIND_LABELS,
  type ClubSession,
} from '@/lib/portal/queries'
import { SessionList } from '@/components/portal/session-list'
import { dDayLabel, isPastDue } from '@/lib/portal/deadline'
import { formatKstDateTime, formatKstDay } from '@/lib/utils/format-date'

export const dynamic = 'force-dynamic'

/**
 * 아직 낼 수 있고 마감이 걸린 회차의 마감 시각. 없으면 null.
 * 마감 없이 열려만 있는 제출은 급하지 않으므로 세지 않는다.
 */
function openDue(s: ClubSession): string | null {
  if (s.post_due && !isPastDue(s.post_due)) return s.post_due
  if (s.allow_submissions && s.submission_due && !isPastDue(s.submission_due))
    return s.submission_due
  return null
}

/**
 * 포털 홈. 공지 + 정규 세션. ?cohort=43 으로 지난 기수 아카이브 열람.
 * 학회원에게는 공개된 세션만, 임원진에게는 비공개 초안까지 보인다.
 *
 * 비정규 세션(인사이트·스터디·컨벤션·기타)은 사이드바의 종류별 페이지로
 * 뺐다. 인사이트가 주차별로 쌓이면 홈에서 정규 세션이 밀려나기 때문이다.
 * 아카이브만 예외로 전 종류를 여기서 보여준다. 사이드바 링크에는 기수가
 * 실리지 않아 지난 기수의 비정규 세션에 닿을 다른 경로가 없다.
 */
export default async function MembersHomePage({
  searchParams,
}: {
  searchParams: Promise<{ cohort?: string }>
}) {
  const [{ cohort: cohortParam }, siteConfig, identity] = await Promise.all([
    searchParams,
    getSiteConfig(),
    getPortalIdentity(),
  ])
  const currentCohort = siteConfig.cohort
  const cohort = cohortParam ? Number(cohortParam) : currentCohort
  const isArchive = cohort !== currentCohort
  const isExec = identity?.role === 'exec'
  // 지난 기수 아카이브는 임원진 전용 (학회장 결정, 2026-08-04)
  if (isArchive && !isExec) redirect('/members')

  const [notices, sessions] = await Promise.all([
    isArchive ? Promise.resolve([]) : getNotices(cohort),
    getSessions({ cohort, publishedOnly: !isExec }),
  ])

  const regular = sessions.filter((s) => s.kind === 'regular')
  const empty = isArchive ? sessions.length === 0 : regular.length === 0

  // 비정규 세션을 사이드바로 뺐더니 인사이트 과제 마감이 홈에서 사라졌다.
  // 종류와 무관하게 마감이 남은 회차를 임박순으로 한 자리에 모은다.
  // 세션은 이미 전 종류를 조회했으므로 추가 비용은 없다.
  const pending = isArchive
    ? []
    : sessions
        .map((s) => ({ session: s, due: openDue(s) }))
        .filter(
          (x): x is { session: ClubSession; due: string } => x.due !== null,
        )
        .sort((a, b) => Date.parse(a.due) - Date.parse(b.due))

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <h1 className="font-display text-2xl font-bold tracking-tight text-fg-primary md:text-3xl">
          {isArchive ? `${cohort}기 아카이브` : `${cohort}기 학회원 페이지`}
        </h1>
        {isArchive ? (
          <Link
            href={'/members' as Route}
            className="btn btn-sm btn-secondary"
          >
            {currentCohort}기로 돌아가기
          </Link>
        ) : (
          isExec && (
            <Link
              href={`/members?cohort=${currentCohort - 1}` as Route}
              className="btn btn-sm btn-secondary"
            >
              {currentCohort - 1}기 아카이브
            </Link>
          )
        )}
      </div>

      {pending.length > 0 && (
        <section className="mt-10">
          <SectionLabel>마감이 남은 제출</SectionLabel>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {pending.map(({ session: s, due }) => (
              <li key={s.id}>
                <Link
                  href={`/members/sessions/${s.id}` as Route}
                  className="flex h-full flex-col gap-3 rounded-2xl border border-accent-text/30 bg-accent/15 p-5 transition-colors hover:border-accent-text/60 hover:bg-accent/25"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="badge badge-accent">{dDayLabel(due)}</span>
                    <span className="ui-meta text-fg-subtle">
                      {formatKstDateTime(due).slice(5)}
                    </span>
                  </span>
                  <span className="font-display text-base font-bold tracking-tight text-fg-primary">
                    {s.title}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {notices.length > 0 && (
        <section className="mt-10">
          <SectionLabel>공지사항</SectionLabel>
          <ul className="card mt-3 divide-y divide-border overflow-hidden">
            {notices.map((n) => (
              <li key={n.id} className="px-5 py-4">
                <div className="flex items-baseline gap-2.5">
                  {n.pinned && <span className="badge">고정</span>}
                  <span className="min-w-0 font-display text-base font-bold tracking-tight text-fg-primary">
                    {n.title}
                  </span>
                  <span className="ui-meta ml-auto shrink-0 text-fg-muted">
                    {formatKstDay(n.created_at)}
                  </span>
                </div>
                {n.content_md && (
                  <p className="mt-1.5 max-w-[68ch] whitespace-pre-wrap font-display text-[0.9375rem] leading-relaxed text-fg-subtle">
                    {n.content_md}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {isArchive ? (
        SESSION_KINDS.map((k) => (
          <SessionList
            key={k}
            title={SESSION_KIND_LABELS[k]}
            sessions={sessions.filter((s) => s.kind === k)}
            isExec={isExec}
          />
        ))
      ) : (
        <SessionList
          title={SESSION_KIND_LABELS.regular}
          sessions={regular}
          isExec={isExec}
        />
      )}

      {empty && (
        <p className="mt-16 text-center font-display text-sm text-fg-muted">
          {isArchive
            ? '아직 등록된 세션이 없습니다.'
            : '아직 등록된 정규 세션이 없습니다.'}
        </p>
      )}
    </div>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-display text-lg font-bold tracking-tight text-fg-primary">
      {children}
    </h2>
  )
}

import Link from 'next/link'
import type { Route } from 'next'
import { notFound } from 'next/navigation'
import { requireExec } from '@/lib/portal/auth'
import { getMockInvestBallots, getMockInvestRound } from '@/lib/portal/queries'
import { formatWon, tallyRound } from '@/lib/portal/mock-invest'
import { AutoRefresh } from '@/components/portal/auto-refresh'
import { formatKstDateTime } from '@/lib/utils/format-date'

export const dynamic = 'force-dynamic'

const REFRESH_SECONDS = 5

/**
 * 순위 송출 화면 (임원진). 포털 사이드바 위를 덮어 화면 전체를 쓰고,
 * 5초마다 서버에서 다시 그린다. 이유는 싣지 않는다(결과 정리 화면 몫).
 */
export default async function MockInvestLivePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireExec()
  const { id } = await params
  const round = await getMockInvestRound(id)
  if (!round) notFound()
  const ballots = await getMockInvestBallots(id)
  const rows = tallyRound(round.teams, ballots)
  const top = rows[0]?.chips ?? 0

  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-bg-base px-8 py-10 md:px-16 md:py-14">
      <AutoRefresh seconds={REFRESH_SECONDS} />
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p
            translate="no"
            className="font-mono text-sm uppercase tracking-[0.32em] text-fg-muted"
          >
            VERY · MOCK INVESTMENT
          </p>
          <h1 className="mt-3 font-display text-5xl font-bold text-fg-primary md:text-6xl">
            {round.title}
          </h1>
        </div>
        <div className="text-right">
          <p className="font-display text-2xl text-fg-subtle">
            제출{' '}
            <span className="font-mono text-5xl tabular-nums text-fg-primary">
              {ballots.length}
            </span>
            명
          </p>
          <p className="mt-2 font-display text-sm text-fg-muted">
            {round.is_open ? '투자 진행 중' : '투자 마감'} · {formatKstDateTime(new Date().toISOString()).slice(11, 16)} 기준
          </p>
        </div>
      </div>

      <ol className="mt-12 space-y-5">
        {rows.map((r, i) => {
          const lead = top > 0 && r.chips === top
          const width = top > 0 ? Math.max(2, (r.chips / top) * 100) : 2
          return (
            <li key={r.team} className="grid grid-cols-[3rem_minmax(8rem,16rem)_1fr] items-center gap-6">
              <span
                className={`font-mono text-4xl tabular-nums ${lead ? 'text-accent-text' : 'text-fg-muted'}`}
              >
                {i + 1}
              </span>
              <span
                className={`truncate font-display text-3xl ${lead ? 'font-bold text-fg-primary' : 'text-fg-subtle'}`}
              >
                {r.team}
              </span>
              <div className="flex items-center gap-5">
                <div
                  className={`h-12 transition-[width] duration-700 ${lead ? 'bg-accent' : 'bg-fg-primary/25'}`}
                  style={{ width: `${width}%`, maxWidth: 'calc(100% - 16rem)' }}
                />
                <span
                  className={`shrink-0 font-display text-3xl tabular-nums ${lead ? 'font-bold text-fg-primary' : 'text-fg-subtle'}`}
                >
                  {formatWon(r.chips)}
                </span>
              </div>
            </li>
          )
        })}
      </ol>

      <Link
        href={'/members/manage/invest' as Route}
        className="fixed bottom-4 right-6 font-display text-xs text-fg-muted hover:text-fg-primary"
      >
        나가기
      </Link>
    </div>
  )
}

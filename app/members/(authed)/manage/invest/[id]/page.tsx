import Link from 'next/link'
import type { Route } from 'next'
import { notFound } from 'next/navigation'
import { requireExec } from '@/lib/portal/auth'
import { getMockInvestBallots, getMockInvestRound } from '@/lib/portal/queries'
import { formatWon, tallyRound } from '@/lib/portal/mock-invest'

export const dynamic = 'force-dynamic'

/**
 * 결과 정리 (임원진). 팀마다 모금액, 받은 투자 이유, 받은 미투자 이유.
 * 각 팀에 그대로 보낼 자료라 투표자 이름과 이메일은 싣지 않는다
 * (getMockInvestBallots가 이메일을 고르지 않는다).
 */
export default async function MockInvestResultPage({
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

  return (
    <div className="max-w-3xl">
      <p
        translate="no"
        className="font-mono text-[10px] uppercase tracking-[0.32em] text-fg-primary"
      >
        MANAGE · MOCK INVESTMENT
      </p>
      <h1 className="mt-2 font-display text-3xl text-fg-primary">{round.title} 결과</h1>
      <p className="mt-2 font-display text-sm text-fg-subtle">
        {round.is_open ? '진행 중' : '마감'} · 제출 {ballots.length}명
      </p>
      <div className="mt-4 flex flex-wrap gap-5">
        <a
          href={`/members/manage/invest/${round.id}/csv`}
          className="border border-fg-primary px-4 py-2 font-display text-xs text-fg-primary transition-colors hover:bg-fg-primary hover:text-bg-base"
        >
          CSV 내려받기
        </a>
        <Link
          href={'/members/manage/invest' as Route}
          className="px-1 py-2 font-display text-xs text-fg-subtle hover:text-fg-primary"
        >
          라운드 목록
        </Link>
      </div>

      <ol className="mt-10 space-y-6">
        {rows.map((r, i) => (
          <li key={r.team} className="border border-border p-6">
            <div className="flex flex-wrap items-baseline gap-4">
              <span className="font-mono text-sm tabular-nums text-fg-muted">{i + 1}위</span>
              <h2 className="font-display text-xl font-bold text-fg-primary">{r.team}</h2>
              <span className="ml-auto font-display text-lg tabular-nums text-fg-primary">
                {formatWon(r.chips)}
              </span>
            </div>
            <h3 className="mt-5 font-display text-sm text-fg-subtle">
              투자 이유 {r.investReasons.length}건
            </h3>
            <ul className="mt-2 space-y-1">
              {r.investReasons.map((x, j) => (
                <li key={j} className="font-display text-sm text-fg-primary">
                  <span className="mr-2 font-display text-xs tabular-nums text-fg-muted">
                    {formatWon(x.chips)}
                  </span>
                  {x.reason}
                </li>
              ))}
            </ul>
            <h3 className="mt-5 font-display text-sm text-fg-subtle">
              투자하지 않은 이유 {r.passReasons.length}건
            </h3>
            <ul className="mt-2 space-y-1">
              {r.passReasons.map((reason, j) => (
                <li key={j} className="font-display text-sm text-fg-primary">
                  {reason}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  )
}

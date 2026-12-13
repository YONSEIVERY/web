import { redirect } from 'next/navigation'
import { getPortalIdentity } from '@/lib/portal/auth'
import { getMyMockInvestBallot, getOpenMockInvestRound } from '@/lib/portal/queries'
import { MockInvestForm } from '@/components/portal/mock-invest-form'

export const dynamic = 'force-dynamic'

/**
 * 모의 투자 (0038). 열린 라운드에 칩을 나눠 투표한다. 학회원과 임원진 모두.
 * 이미 낸 표가 있으면 그 값을 채워 보여 주고, 라운드가 열려 있는 동안 고친다.
 */
export default async function MockInvestPage() {
  const identity = await getPortalIdentity()
  if (!identity) redirect('/members/login')
  const round = await getOpenMockInvestRound()
  const mine = round ? await getMyMockInvestBallot(round.id, identity.email) : null

  return (
    <div>
      <p
        translate="no"
        className="font-mono text-[10px] uppercase tracking-[0.32em] text-fg-primary"
      >
        MOCK INVESTMENT
      </p>
      <h1 className="mt-2 font-display text-3xl text-fg-primary">
        {round ? round.title : '모의 투자'}
      </h1>
      {round ? (
        <MockInvestForm
          roundId={round.id}
          teams={round.teams}
          initial={mine}
        />
      ) : (
        <p className="mt-8 max-w-2xl border border-border p-12 text-center font-display text-sm text-fg-muted">
          지금 열린 모의 투자 라운드가 없습니다.
        </p>
      )}
    </div>
  )
}

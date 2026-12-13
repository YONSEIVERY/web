import Link from 'next/link'
import type { Route } from 'next'
import { requireExec } from '@/lib/portal/auth'
import { getMockInvestRounds } from '@/lib/portal/queries'
import { setMockInvestRoundOpen } from '@/app/members/actions/mock-invest'
import { MockInvestRoundForm } from '@/components/portal/mock-invest-round-form'
import { PortalSubmitButton } from '@/components/portal/submit-button'
import { DeleteButton } from '@/components/admin/delete-button'
import { formatKstDateTime } from '@/lib/utils/format-date'

export const dynamic = 'force-dynamic'

const LINK_CLASS =
  'font-mono text-[10px] uppercase tracking-[0.24em] text-fg-subtle underline-offset-4 hover:text-fg-primary hover:underline'

/** 모의 투자 라운드 관리 (0038). 만들기, 열기·닫기, 삭제, 결과와 순위 화면으로 가는 길. */
export default async function ManageMockInvestPage() {
  await requireExec()
  const rounds = await getMockInvestRounds()

  return (
    <div>
      <p
        translate="no"
        className="font-mono text-[10px] uppercase tracking-[0.32em] text-fg-primary"
      >
        MANAGE · MOCK INVESTMENT
      </p>
      <h1 className="mt-2 font-display text-3xl text-fg-primary">모의 투자 관리</h1>

      <MockInvestRoundForm />

      <ul className="mt-10 divide-y divide-border border border-border">
        {rounds.map((r) => (
          <li key={r.id} className="flex flex-col gap-3 p-4 md:flex-row md:items-start">
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-3">
                <span
                  className={`font-display text-xs ${r.is_open ? 'text-accent-text' : 'text-fg-muted'}`}
                >
                  {r.is_open ? '열림' : '닫힘'}
                </span>
                <span className="font-display text-sm font-bold text-fg-primary">{r.title}</span>
                <span className="ml-auto shrink-0 font-mono text-[10px] text-fg-muted">
                  {formatKstDateTime(r.created_at).slice(0, 10)}
                </span>
              </div>
              <p className="mt-1 font-display text-sm text-fg-subtle">
                {r.teams.length}팀 · {r.teams.join(', ')}
              </p>
              <div className="mt-3 flex flex-wrap gap-5">
                <Link href={`/members/manage/invest/${r.id}/live` as Route} className={LINK_CLASS}>
                  순위 화면
                </Link>
                <Link href={`/members/manage/invest/${r.id}` as Route} className={LINK_CLASS}>
                  결과 정리
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <form action={setMockInvestRoundOpen}>
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="open" value={r.is_open ? 'false' : 'true'} />
                <PortalSubmitButton
                  label={r.is_open ? '닫기' : '열기'}
                  pendingLabel="바꾸는 중…"
                  className="border border-fg-primary px-4 py-2 font-display text-xs text-fg-primary transition-colors hover:bg-fg-primary hover:text-bg-base"
                />
              </form>
              <DeleteButton
                kind="mock_invest_round"
                id={r.id}
                label={`${r.title} 라운드와 투표 전체`}
              />
            </div>
          </li>
        ))}
        {rounds.length === 0 && (
          <li className="p-12 text-center font-display text-sm text-fg-muted">
            만든 라운드가 없습니다.
          </li>
        )}
      </ul>
      <p className="mt-4 font-display text-xs text-fg-muted">
        라운드를 열면 다른 라운드는 자동으로 닫힙니다. 닫힌 라운드는 학회원이 고칠 수 없습니다.
      </p>
    </div>
  )
}

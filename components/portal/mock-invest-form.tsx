'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { submitMockInvestBallot } from '@/app/members/actions/mock-invest'
import {
  MAX_CHIPS_PER_TEAM,
  MAX_REASON,
  TOTAL_CHIPS,
  chipsUsed,
  formatWon,
  ownValue,
  validateBallot,
  type BallotPick,
} from '@/lib/portal/mock-invest'

const INPUT_CLASS =
  'w-full border border-border bg-bg-base px-4 py-3 font-display text-base text-fg-primary placeholder:text-fg-muted focus:border-fg-primary focus:outline-none md:text-sm'

// select의 "소속 팀 없음" 값. 저장할 때는 빈 문자열이 된다. 아직 고르지 않은
// 상태(null)와 갈라야 내 팀을 깜빡한 사람이 소속 없음으로 처리되지 않는다.
const NO_TEAM = '__none__'

const STEP_CLASS =
  'flex h-11 w-11 items-center justify-center border border-border font-mono text-lg text-fg-primary transition-colors hover:border-fg-primary disabled:cursor-not-allowed disabled:opacity-30'

export type MockInvestInitial = {
  ownTeam: string
  picks: BallotPick[]
  passTeam: string
  passReason: string
} | null

/**
 * 학회원 투자 폼. 칩 수는 버튼으로만 바꿔 정수 0~5를 벗어날 수 없게 하고,
 * 제출 직전에 서버와 같은 validateBallot을 돌려 사유를 바로 보여 준다.
 * 서버 액션이 같은 검사를 다시 하므로 여기 검사는 안내용이다.
 */
export function MockInvestForm({
  roundId,
  teams,
  initial,
}: {
  roundId: string
  teams: string[]
  initial: MockInvestInitial
}) {
  const router = useRouter()
  const [ownChoice, setOwnChoice] = useState<string | null>(initial ? initial.ownTeam : null)
  const ownTeam = ownChoice ?? ''
  const [chips, setChips] = useState<Record<string, number>>(() =>
    Object.fromEntries((initial?.picks ?? []).map((p) => [p.team, p.chips])),
  )
  const [reasons, setReasons] = useState<Record<string, string>>(() =>
    Object.fromEntries((initial?.picks ?? []).map((p) => [p.team, p.reason])),
  )
  const [passTeam, setPassTeam] = useState(initial?.passTeam ?? '')
  const [passReason, setPassReason] = useState(initial?.passReason ?? '')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(Boolean(initial))

  const used = chipsUsed(chips)
  const left = TOTAL_CHIPS - used
  const chipsOf = (team: string) => ownValue(chips, team) ?? 0
  const passOptions = teams.filter((t) => t !== ownTeam && !chipsOf(t))

  const changeOwnTeam = (value: string) => {
    const team = value === NO_TEAM ? '' : value
    setOwnChoice(value ? team : null)
    if (team) {
      setChips((c) => ({ ...c, [team]: 0 }))
      if (passTeam === team) setPassTeam('')
    }
    setSaved(false)
  }

  const step = (team: string, delta: number) => {
    const next = Math.min(MAX_CHIPS_PER_TEAM, Math.max(0, chipsOf(team) + delta))
    if (delta > 0 && left <= 0) return
    setChips((c) => ({ ...c, [team]: next }))
    if (next > 0 && passTeam === team) setPassTeam('')
    setSaved(false)
  }

  const submit = async () => {
    if (pending) return
    if (ownChoice === null) {
      setError('내 팀을 골라주세요. 창업팀에 속하지 않았다면 소속 팀 없음을 고르세요.')
      return
    }
    const input = { ownTeam, chips, reasons, passTeam, passReason }
    const checked = validateBallot(teams, input)
    if (!checked.ok) {
      setError(checked.error)
      return
    }
    setPending(true)
    setError(null)
    try {
      const res = await submitMockInvestBallot(roundId, input)
      if (!res.ok) throw new Error(res.error)
      setSaved(true)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : '저장에 실패했습니다.')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="mt-8 max-w-2xl">
      <section className="border border-border p-6">
        <h2 className="font-display text-lg text-fg-primary">1. 내 팀</h2>
        <p className="mt-1 font-display text-sm text-fg-subtle">
          내 팀에는 투자할 수 없습니다. 창업팀에 속하지 않았다면 소속 팀 없음을 고르세요.
        </p>
        <select
          value={ownChoice === null ? '' : ownChoice || NO_TEAM}
          onChange={(e) => changeOwnTeam(e.target.value)}
          aria-label="내 팀"
          className={`${INPUT_CLASS} mt-4`}
        >
          <option value="">팀을 고르세요</option>
          {teams.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
          <option value={NO_TEAM}>소속 팀 없음</option>
        </select>
      </section>

      <section className="mt-6 border border-border">
        <div className="sticky top-14 z-10 flex items-baseline justify-between gap-4 border-b border-border bg-bg-base p-6 md:top-0">
          <h2 className="font-display text-lg text-fg-primary">2. 칩 나누기</h2>
          <p className="font-display text-sm text-fg-subtle" aria-live="polite">
            남은 칩{' '}
            <span
              className={`font-mono text-2xl tabular-nums ${left === 0 ? 'text-fg-primary' : 'text-accent-text'}`}
            >
              {left}
            </span>
            개 · 배분 {formatWon(used)}
          </p>
        </div>
        <p className="px-6 pt-4 font-display text-sm text-fg-subtle">
          칩 1개는 1,000만 원입니다. {TOTAL_CHIPS}개(1억 원)를 모두 나누고, 한 팀에는{' '}
          {MAX_CHIPS_PER_TEAM}개까지 줄 수 있습니다. 칩을 준 팀마다 이유를 한 문장 적어주세요.
          아래 미투자 이유를 적을 팀이 필요하니 내 팀 말고 한 팀은 칩을 주지 마세요.
        </p>
        <ul className="divide-y divide-border">
          {teams.map((team) => {
            const n = chipsOf(team)
            const own = team === ownTeam
            return (
              <li key={team} className="p-6">
                <div className="flex items-center gap-4">
                  <span className="min-w-0 flex-1 font-display text-base text-fg-primary">
                    {team}
                    {own && (
                      <span className="ml-2 font-display text-xs text-fg-muted">내 팀</span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => step(team, -1)}
                    disabled={own || n === 0}
                    aria-label={`${team} 칩 빼기`}
                    className={STEP_CLASS}
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-mono text-xl tabular-nums text-fg-primary">
                    {n}
                  </span>
                  <button
                    type="button"
                    onClick={() => step(team, 1)}
                    disabled={own || n >= MAX_CHIPS_PER_TEAM || left <= 0}
                    aria-label={`${team} 칩 더하기`}
                    className={STEP_CLASS}
                  >
                    +
                  </button>
                </div>
                {n > 0 && (
                  <input
                    type="text"
                    value={ownValue(reasons, team) ?? ''}
                    onChange={(e) => {
                      setReasons((r) => ({ ...r, [team]: e.target.value }))
                      setSaved(false)
                    }}
                    maxLength={MAX_REASON}
                    aria-label={`${team}에 투자한 이유`}
                    placeholder="투자한 이유를 한 문장으로"
                    className={`${INPUT_CLASS} mt-3`}
                  />
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <section className="mt-6 border border-border p-6">
        <h2 className="font-display text-lg text-fg-primary">3. 투자하지 않은 팀</h2>
        <p className="mt-1 font-display text-sm text-fg-subtle">
          칩을 주지 않은 팀 중 하나를 골라 투자하지 않은 이유를 한 문장 적어주세요.
        </p>
        <select
          value={passTeam}
          onChange={(e) => {
            setPassTeam(e.target.value)
            setSaved(false)
          }}
          aria-label="투자하지 않은 팀"
          className={`${INPUT_CLASS} mt-4`}
        >
          <option value="">팀을 고르세요</option>
          {passOptions.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={passReason}
          onChange={(e) => {
            setPassReason(e.target.value)
            setSaved(false)
          }}
          maxLength={MAX_REASON}
          aria-label="투자하지 않은 이유"
          placeholder="투자하지 않은 이유를 한 문장으로"
          className={`${INPUT_CLASS} mt-3`}
        />
      </section>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={submit}
          disabled={pending}
          className="inline-flex items-center gap-3 border border-fg-primary px-5 py-3 font-display text-sm text-fg-primary transition-colors hover:bg-fg-primary hover:text-bg-base disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? '저장 중…' : initial ? '다시 제출' : '제출'}
        </button>
        {error ? (
          <p role="alert" className="text-sm text-red-400">
            {error}
          </p>
        ) : saved ? (
          <p className="font-display text-sm text-fg-subtle">
            제출했습니다. 라운드가 열려 있는 동안 다시 고칠 수 있습니다.
          </p>
        ) : null}
      </div>
    </div>
  )
}

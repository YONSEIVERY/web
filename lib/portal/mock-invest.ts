/**
 * 모의 투자 라운드 규칙 (0038). 서버 액션과 투자 화면이 같은 함수를 쓴다.
 *
 * 순수 함수만 둔다. server-only를 걸지 않고 경로 별칭(@/)도 쓰지 않는다.
 * 클라이언트 폼이 그대로 부르고, tests/mock-invest.test.mjs가 node로 바로
 * 불러 검사하기 때문이다.
 *
 * 칩 합계·팀당 상한·이유 필수는 0038의 CHECK도 다시 막는다. 숫자를 바꾸면
 * 마이그레이션의 mock_invest_ballot_valid도 함께 바꿔야 한다.
 */

export const TOTAL_CHIPS = 10
export const MAX_CHIPS_PER_TEAM = 5
export const CHIP_WON = 10_000_000
export const MAX_REASON = 300
export const MAX_TEAMS = 20
export const MAX_TEAM_NAME = 40

export type BallotPick = { team: string; chips: number; reason: string }

/**
 * 폼이 보내는 값. 팀 이름을 키로 칩과 이유를 받는다.
 * ownTeam이 빈 문자열이면 소속 팀 없음(창업팀에 속하지 않은 운영진 등)이다.
 */
export type BallotInput = {
  ownTeam: string
  chips: Record<string, number>
  reasons: Record<string, string>
  passTeam: string
  passReason: string
}

/** DB 행 모양. picks에는 칩을 1개 이상 준 팀만 들어간다. */
export type Ballot = {
  ownTeam: string
  picks: BallotPick[]
  passTeam: string
  passReason: string
}

type Result<T> = { ok: true; value: T } | { ok: false; error: string }

export function chipsUsed(chips: Record<string, number>): number {
  return Object.values(chips).reduce((sum, n) => sum + (n || 0), 0)
}

/**
 * 팀 이름 키 조회. rec[team]을 그대로 쓰면 'constructor' 같은 이름이
 * Object.prototype의 속성을 집어 와 칩 수가 함수가 된다.
 */
export function ownValue<T>(rec: Record<string, T> | undefined, key: string): T | undefined {
  return rec && Object.hasOwn(rec, key) ? rec[key] : undefined
}

export function validateBallot(teams: string[], input: BallotInput): Result<Ballot> {
  const ownTeam = String(input.ownTeam ?? '')
  if (ownTeam && !teams.includes(ownTeam)) return { ok: false, error: '목록에 없는 팀이 있습니다.' }

  for (const [team, n] of Object.entries(input.chips ?? {})) {
    if (n && !teams.includes(team)) return { ok: false, error: '목록에 없는 팀이 있습니다.' }
  }

  const picks: BallotPick[] = []
  let total = 0
  for (const team of teams) {
    const chips = ownValue(input.chips, team) ?? 0
    if (!Number.isInteger(chips) || chips < 0 || chips > MAX_CHIPS_PER_TEAM)
      return { ok: false, error: `한 팀에는 칩을 0~${MAX_CHIPS_PER_TEAM}개 줄 수 있습니다.` }
    if (chips === 0) continue
    if (team === ownTeam) return { ok: false, error: '내 팀에는 투자할 수 없습니다.' }
    const reason = String(ownValue(input.reasons, team) ?? '').trim()
    if (!reason) return { ok: false, error: `${team}에 투자한 이유를 적어주세요.` }
    if (reason.length > MAX_REASON)
      return { ok: false, error: `이유는 ${MAX_REASON}자 이하로 적어주세요.` }
    picks.push({ team, chips, reason })
    total += chips
  }
  if (total !== TOTAL_CHIPS)
    return {
      ok: false,
      error: `칩 ${TOTAL_CHIPS}개를 모두 나눠야 합니다. 지금 ${total}개입니다.`,
    }

  // 0칩 팀이 하나도 없으면 미투자 이유를 적을 곳이 없다. 이유를 생략하게 두지
  // 않고 한 팀을 비우게 한다(모든 표가 같은 모양이라 집계와 DB가 단순하다).
  const passTeam = String(input.passTeam ?? '')
  if (!teams.some((t) => t !== ownTeam && !picks.some((p) => p.team === t)))
    return {
      ok: false,
      error: '투자하지 않은 이유를 적을 팀이 없습니다. 한 팀은 칩을 주지 말아 주세요.',
    }
  if (!passTeam) return { ok: false, error: '투자하지 않은 팀 하나를 골라 이유를 적어주세요.' }
  if (!teams.includes(passTeam)) return { ok: false, error: '목록에 없는 팀이 있습니다.' }
  if (passTeam === ownTeam)
    return { ok: false, error: '투자하지 않은 이유는 내 팀이 아닌 팀에 적어주세요.' }
  if (picks.some((p) => p.team === passTeam))
    return { ok: false, error: '투자하지 않은 이유는 칩을 주지 않은 팀에 적어주세요.' }
  const passReason = String(input.passReason ?? '').trim()
  if (!passReason) return { ok: false, error: `${passTeam}에 투자하지 않은 이유를 적어주세요.` }
  if (passReason.length > MAX_REASON)
    return { ok: false, error: `이유는 ${MAX_REASON}자 이하로 적어주세요.` }

  return { ok: true, value: { ownTeam, picks, passTeam, passReason } }
}

/** 라운드 만들기 칸의 팀 목록. 한 줄에 한 팀, 빈 줄은 건너뛴다. */
export function parseTeams(text: string): Result<string[]> {
  const teams = String(text ?? '')
    .split(/\r?\n/)
    .map((t) => t.trim())
    .filter(Boolean)
  if (teams.length < 2) return { ok: false, error: '팀을 두 개 이상 적어주세요.' }
  if (teams.length > MAX_TEAMS)
    return { ok: false, error: `팀은 ${MAX_TEAMS}개까지 적을 수 있습니다.` }
  if (teams.some((t) => t.length > MAX_TEAM_NAME))
    return { ok: false, error: `팀 이름은 ${MAX_TEAM_NAME}자 이하로 적어주세요.` }
  if (new Set(teams).size !== teams.length)
    return { ok: false, error: '같은 팀 이름이 두 번 들어 있습니다.' }
  return { ok: true, value: teams }
}

/** 칩 수를 원 단위 금액으로. 23 → "2억 3,000만 원", 0 → "0원" */
export function formatWon(chips: number): string {
  const man = chips * (CHIP_WON / 10_000)
  if (man === 0) return '0원'
  const eok = Math.floor(man / 10_000)
  const rest = man % 10_000
  const parts: string[] = []
  if (eok) parts.push(`${eok.toLocaleString('ko-KR')}억`)
  if (rest) parts.push(`${rest.toLocaleString('ko-KR')}만`)
  return `${parts.join(' ')} 원`
}

export type TeamTally = {
  team: string
  chips: number
  investReasons: { chips: number; reason: string }[]
  passReasons: string[]
}

/**
 * 팀별 집계. 모금액 내림차순, 같으면 라운드 목록 순서.
 * 이유는 칩 많은 순, 같으면 가나다순으로 둔다. 제출 순서를 그대로 두면
 * 팀이 받은 자료에서 누가 썼는지 짐작할 여지가 생긴다.
 * 목록에서 빠진 팀 이름(라운드를 고친 경우 등)은 집계하지 않는다.
 */
export function tallyRound(
  teams: string[],
  ballots: Pick<Ballot, 'picks' | 'passTeam' | 'passReason'>[],
): TeamTally[] {
  const byTeam = new Map<string, TeamTally>(
    teams.map((team) => [team, { team, chips: 0, investReasons: [], passReasons: [] }]),
  )
  for (const b of ballots) {
    for (const p of b.picks) {
      const t = byTeam.get(p.team)
      if (!t) continue
      t.chips += p.chips
      t.investReasons.push({ chips: p.chips, reason: p.reason })
    }
    byTeam.get(b.passTeam)?.passReasons.push(b.passReason)
  }
  const order = new Map(teams.map((t, i) => [t, i]))
  const rows = [...byTeam.values()]
  for (const r of rows) {
    r.investReasons.sort((a, b) => b.chips - a.chips || a.reason.localeCompare(b.reason, 'ko'))
    r.passReasons.sort((a, b) => a.localeCompare(b, 'ko'))
  }
  return rows.sort(
    (a, b) => b.chips - a.chips || (order.get(a.team) ?? 0) - (order.get(b.team) ?? 0),
  )
}

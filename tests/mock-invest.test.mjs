// 모의 투자 규칙 검사 (lib/portal/mock-invest.ts). 실행: npm test
// Node 24의 타입 제거로 .ts를 그대로 불러온다.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatWon, parseTeams, tallyRound, validateBallot } from '../lib/portal/mock-invest.ts'

const TEAMS = ['A', 'B', 'C', 'D', 'E']
const ok = () => ({
  ownTeam: 'A',
  chips: { B: 5, C: 3, D: 2 },
  reasons: { B: 'b', C: 'c', D: 'd' },
  passTeam: 'E',
  passReason: 'e',
})
const err = (input) => {
  const r = validateBallot(TEAMS, input)
  assert.equal(r.ok, false)
  return r.error
}

test('올바른 표는 통과하고 칩 준 팀만 picks에 남는다', () => {
  const r = validateBallot(TEAMS, { ...ok(), chips: { ...ok().chips, A: 0, E: 0 } })
  assert.equal(r.ok, true)
  assert.deepEqual(r.value.picks.map((p) => [p.team, p.chips]), [['B', 5], ['C', 3], ['D', 2]])
})

test('합계는 정확히 10', () => {
  assert.match(err({ ...ok(), chips: { B: 5, C: 3, D: 1 } }), /지금 9개/)
  assert.match(err({ ...ok(), chips: { B: 5, C: 4, D: 2 } }), /지금 11개/)
})

test('팀당 0~5 정수', () => {
  assert.match(err({ ...ok(), chips: { B: 6, C: 2, D: 2 } }), /0~5개/)
  assert.match(err({ ...ok(), chips: { B: 4.5, C: 3.5, D: 2 } }), /0~5개/)
  assert.match(err({ ...ok(), chips: { B: -1, C: 5, D: 5, E: 1 } }), /0~5개/)
})

test('자기 팀은 0칩', () => {
  assert.match(err({ ...ok(), chips: { A: 1, B: 5, C: 2, D: 2 } }), /내 팀에는/)
})

test('칩 준 팀마다 이유 필수', () => {
  assert.match(err({ ...ok(), reasons: { B: 'b', C: '   ', D: 'd' } }), /C에 투자한 이유/)
})

test('미투자 이유 팀은 0칩이고 자기 팀이 아니며 이유가 있어야 한다', () => {
  assert.match(err({ ...ok(), passTeam: '' }), /투자하지 않은 팀/)
  assert.match(err({ ...ok(), passTeam: 'A' }), /내 팀이 아닌/)
  assert.match(err({ ...ok(), passTeam: 'B' }), /칩을 주지 않은/)
  assert.match(err({ ...ok(), passTeam: 'Z' }), /목록에 없는/)
  assert.match(err({ ...ok(), passReason: ' ' }), /E에 투자하지 않은 이유/)
})

test('내 팀은 목록에 있어야 하고 목록 밖 팀에 칩을 줄 수 없다', () => {
  assert.match(err({ ...ok(), ownTeam: 'Z' }), /목록에 없는/)
  assert.match(err({ ...ok(), chips: { ...ok().chips, Z: 1 } }), /목록에 없는/)
})

test('소속 팀 없음이면 어느 팀에나 투자하고, 0칩 팀이 없으면 막힌다', () => {
  const r = validateBallot(TEAMS, { ...ok(), ownTeam: '', chips: { A: 5, B: 3, C: 2 }, reasons: { A: 'a', B: 'b', C: 'c' } })
  assert.equal(r.ok, true)
  assert.equal(r.value.ownTeam, '')
  const all = { A: 2, B: 2, C: 2, D: 2, E: 2 }
  const reasons = { A: 'a', B: 'b', C: 'c', D: 'd', E: 'e' }
  assert.match(err({ ...ok(), ownTeam: '', chips: all, reasons, passTeam: '' }), /적을 팀이 없습니다/)
  // 팀이 있는 사람도 나머지 팀 전부에 주면 같은 안내
  assert.match(err({ ...ok(), chips: { B: 4, C: 2, D: 2, E: 2 }, reasons, passTeam: '' }), /적을 팀이 없습니다/)
})

test('팀 이름이 constructor 같은 내장 속성 이름이어도 통과한다', () => {
  const teams = ['constructor', 'toString', 'A', 'B']
  const r = validateBallot(teams, {
    ownTeam: 'A',
    chips: { constructor: 5, toString: 5 },
    reasons: { constructor: 'c', toString: 't' },
    passTeam: 'B',
    passReason: 'b',
  })
  assert.equal(r.ok, true)
  assert.deepEqual(validateBallot(teams, { ownTeam: 'A', chips: { B: 5 }, reasons: { B: 'b' }, passTeam: 'constructor', passReason: 'x' }).error, '칩 10개를 모두 나눠야 합니다. 지금 5개입니다.')
})

test('금액 표기', () => {
  assert.equal(formatWon(0), '0원')
  assert.equal(formatWon(5), '5,000만 원')
  assert.equal(formatWon(10), '1억 원')
  assert.equal(formatWon(23), '2억 3,000만 원')
})

test('팀 목록 파싱', () => {
  assert.deepEqual(parseTeams(' A \n\nB\r\nC ').value, ['A', 'B', 'C'])
  assert.equal(parseTeams('A').ok, false)
  assert.equal(parseTeams('A\nA').ok, false)
})

test('집계는 모금액 내림차순, 동점은 목록 순서', () => {
  const v = (input) => validateBallot(TEAMS, input).value
  const rows = tallyRound(TEAMS, [
    v(ok()),
    v({ ...ok(), ownTeam: 'B', chips: { A: 5, C: 5 }, reasons: { A: 'a', C: 'c2' }, passTeam: 'D' }),
  ])
  assert.deepEqual(rows.map((r) => [r.team, r.chips]), [['C', 8], ['A', 5], ['B', 5], ['D', 2], ['E', 0]])
  assert.deepEqual(rows[0].investReasons, [{ chips: 5, reason: 'c2' }, { chips: 3, reason: 'c' }])
  assert.deepEqual(rows.find((r) => r.team === 'D').passReasons, ['e'])
  assert.deepEqual(rows.find((r) => r.team === 'E').passReasons, ['e'])
})

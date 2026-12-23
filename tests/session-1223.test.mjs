import assert from 'node:assert/strict'
import test from 'node:test'
import {
  PROGRAM,
  PROGRAM_2H,
  TEAMS,
  clock,
  drawKaraoke,
  duel,
  shuffle, deckByTeam } from '../public/1223/logic.js'

test('가라오케 추첨은 자기 팀 덱을 주지 않고 겹치지 않는다', () => {
  for (let i = 0; i < 500; i++) {
    const pairs = drawKaraoke(TEAMS, 5)
    assert.equal(pairs.length, 5)
    assert.equal(new Set(pairs.map((p) => p.team)).size, 5)
    assert.equal(new Set(pairs.map((p) => p.deck)).size, 5)
    assert.ok(pairs.every((p) => p.team !== p.deck))
  }
})

test('원형 대진은 모든 팀이 한 번씩 공격하고 한 번씩 반론한다', () => {
  const order = shuffle(TEAMS)
  const all = order.map((_, k) => duel(order, k))
  assert.deepEqual([...all.map((d) => d.attack)].sort(), [...TEAMS].sort())
  assert.deepEqual([...all.map((d) => d.defend)].sort(), [...TEAMS].sort())
  assert.ok(all.every((d) => d.attack !== d.defend))
})

test('시계는 종료 순간에만 0:00이 된다', () => {
  assert.equal(clock(180_000), '3:00')
  assert.equal(clock(59_001), '1:00')
  assert.equal(clock(1), '0:01')
  assert.equal(clock(0), '0:00')
  assert.equal(clock(-50), '0:00')
})

test('2시간 버전은 킬러 경쟁사 피칭만 빠지고 순서가 어워즈로 끝난다', () => {
  assert.deepEqual([...PROGRAM_2H].sort(), PROGRAM.filter((p) => p !== '킬러 경쟁사 피칭').sort())
  assert.equal(PROGRAM.at(-1), 'VERY 어워즈')
  assert.equal(PROGRAM_2H.at(-1), 'VERY 어워즈')
})

test('덱은 팀마다 최근 파일 하나이고 순서는 제출 역순이다', () => {
  const names = ['잇득', 'BeAnswer', 'MyTE', 'TICKER', 'SIDEUP', '임앤장', 'Crema&Co.', 'La trace', 'FORWARD', 'TICKER']
  const files = names.map((t, i) => ({ name: `1223_VERY_DEMODAY_${t}.pdf`.normalize(i % 2 ? 'NFC' : 'NFD'), i }))
  const map = deckByTeam(files)
  assert.deepEqual([...map.keys()], ['잇득', 'BEANSWER', 'MyTE', 'TICKER', 'SIDEUP', '임장메이트', 'Crema&Co.', '라트라스', 'FORWARD'])
  assert.equal(map.get('TICKER').i, 3)
})

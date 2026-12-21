import assert from 'node:assert/strict'
import test from 'node:test'
import {
  PROGRAM_2H,
  START,
  TEAMS,
  clock,
  currentRow,
  drawKaraoke,
  duel,
  shuffle,
  timetable,
} from '../public/1223/logic.js'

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

test('타임테이블은 기획안대로 3시간 30분이고 현재 순서를 찾는다', () => {
  const rows = timetable()
  assert.equal(rows[0].label, '19:00')
  assert.equal(rows.at(-1).end, '22:30')
  assert.equal(timetable(START, PROGRAM_2H).at(-1).end, '21:00')
  assert.equal(currentRow(rows, rows[2].from), 2)
  assert.equal(currentRow(rows, rows[0].from - 1), -1)
  assert.equal(currentRow(rows, rows.at(-1).to), -1)
})

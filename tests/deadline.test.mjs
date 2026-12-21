// 마감 표기 검사 (lib/portal/deadline.ts). 실행: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dDayLabel } from '../lib/portal/deadline.ts'

const at = (kst) => Date.parse(`${kst}+09:00`)

test('남은 날은 시간 차가 아니라 한국 날짜로 센다', () => {
  const due = '2026-12-24T14:59:00Z' // 12/24 23:59 KST
  assert.equal(dDayLabel(due, at('2026-12-21T09:00:00')), 'D-3')
  assert.equal(dDayLabel(due, at('2026-12-23T23:59:59')), 'D-1')
  assert.equal(dDayLabel(due, at('2026-12-24T00:00:00')), '오늘 마감')
})

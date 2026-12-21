import assert from 'node:assert/strict'
import test from 'node:test'
import { isRegisterOpen, isRegisterPastDeadline } from '../lib/demoday/status.ts'

const event = {
  register_open: true,
  event_date: '2027-01-23T04:00:00Z',
  event_end_date: '2027-01-23T09:00:00Z',
  register_deadline: '2027-01-17T14:59:00Z', // KST 1/17 23:59
}
const at = (iso) => new Date(iso).getTime()

test('마감 분이 끝날 때까지 받고 자정부터 닫는다', () => {
  assert.equal(isRegisterOpen(event, at('2027-01-17T14:59:59Z')), true)
  assert.equal(isRegisterOpen(event, at('2027-01-17T15:00:00Z')), false)
  assert.equal(isRegisterPastDeadline(event, at('2027-01-17T15:00:00Z')), true)
})

test('마감이 없으면 토글과 행사 종료만 본다', () => {
  const open = { ...event, register_deadline: null }
  assert.equal(isRegisterOpen(open, at('2027-01-20T00:00:00Z')), true)
  assert.equal(isRegisterOpen(open, at('2027-01-23T09:00:01Z')), false)
  assert.equal(isRegisterOpen({ ...open, register_open: false }, at('2027-01-01T00:00:00Z')), false)
  assert.equal(isRegisterOpen(null), false)
})

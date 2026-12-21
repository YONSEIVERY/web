// 12/23 연말 세션 진행 화면의 계산만 모았다. 테스트: tests/session-1223.test.mjs

export const TEAMS = [
  'BEANSWER',
  'SIDEUP',
  '잇득',
  '라트라스',
  'FORWARD',
  'MyTE',
  'Crema&Co.',
  '임장메이트',
  'TICKER',
]

// 시작 시각이 바뀌면 이 한 줄만 고친다.
export const START = '2026-12-23T19:00:00+09:00'
export const PROGRAM = [
  { name: '피치 가라오케', min: 20 },
  { name: '킬러 경쟁사 피칭', min: 70 },
  { name: '휴식', min: 10 },
  { name: '실전 IR 피칭', min: 60 },
  { name: '모의 투자', min: 20 },
  { name: 'VERY 어워즈', min: 30 },
]
// 포털에 공지된 19~21시 안에 마칠 때 쓴다(주소 뒤 ?v=2h).
export const PROGRAM_2H = [
  { name: '피치 가라오케', min: 15 },
  { name: '실전 IR 피칭', min: 60 },
  { name: '휴식', min: 5 },
  { name: '모의 투자', min: 20 },
  { name: 'VERY 어워즈', min: 20 },
]

export function random() {
  return crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32
}

export function shuffle(list, rnd = random) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** 발표 팀과 덱을 겹치지 않게 n쌍 뽑는다. 자기 팀 덱은 받지 않는다. */
export function drawKaraoke(teams, n, rnd = random) {
  const speakers = shuffle(teams, rnd).slice(0, n)
  for (;;) {
    const decks = shuffle(teams, rnd).slice(0, n)
    if (decks.every((d, i) => d !== speakers[i])) {
      return speakers.map((team, i) => ({ team, deck: decks[i] }))
    }
  }
}

/** 원형 배치에서 k번째 팀이 공격하고 다음 팀이 반론한다. */
export function duel(order, k) {
  return { attack: order[k % order.length], defend: order[(k + 1) % order.length] }
}

/** 3:00 형식. 0.1초라도 있으면 1초로 올려 0:00은 종료 때만 보인다. */
export function clock(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

const KST = new Intl.DateTimeFormat('en', {
  timeZone: 'Asia/Seoul',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export function timetable(start = START, program = PROGRAM) {
  let t = new Date(start).getTime()
  return program.map((p) => {
    const row = { ...p, from: t, to: t + p.min * 60_000 }
    t = row.to
    return { ...row, label: KST.format(row.from), end: KST.format(row.to) }
  })
}

/** 지금 진행 중인 순서의 번호. 행사 시간 밖이면 -1. */
export function currentRow(rows, now = Date.now()) {
  return rows.findIndex((r) => now >= r.from && now < r.to)
}

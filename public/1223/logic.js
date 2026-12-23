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

/** 파일 이름에 팀 이름과 다르게 적히는 표기. */
const ALIAS = { 라트라스: ['latrace'], 임장메이트: ['임앤장'], TICKER: ['트리플웨이브'] }
const plain = (s) => s.normalize('NFC').toLowerCase().replace(/[^0-9a-z가-힣]/g, '')

/** 최근 제출부터 온 파일을 팀에 맞춘다. 팀마다 가장 최근 파일 하나이고, Map 순서가 발표 순서(제출 역순)다. */
export function deckByTeam(files) {
  const out = new Map()
  for (const f of files) {
    const name = plain(f.name)
    const team = TEAMS.find((t) => [t, ...(ALIAS[t] ?? [])].some((a) => name.includes(plain(a))))
    if (team && !out.has(team)) out.set(team, f)
  }
  return out
}

export const PROGRAM = ['피치 가라오케', '실전 IR 피칭', '휴식', '킬러 경쟁사 피칭', '모의 투자', 'VERY 어워즈']
// 2시간 안에 마칠 때 쓴다(주소 뒤 ?v=2h).
export const PROGRAM_2H = ['피치 가라오케', '실전 IR 피칭', '휴식', '모의 투자', 'VERY 어워즈']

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

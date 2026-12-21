const KST_FORMAT = new Intl.DateTimeFormat('en', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** ISO 시각을 한국시간 기준 `YYYY.MM.DD HH:mm`으로 포맷한다. 서버가 UTC여도 안전. */
export function formatKstDateTime(iso: string): string {
  const parts = Object.fromEntries(
    KST_FORMAT.formatToParts(new Date(iso)).map((p) => [p.type, p.value]),
  )
  return `${parts.year}.${parts.month}.${parts.day} ${parts.hour}:${parts.minute}`
}

/** ISO 시각을 datetime-local 입력값(`YYYY-MM-DDTHH:mm`, KST 기준)으로 변환. */
export function formatKstDatetimeLocal(iso: string): string {
  const parts = Object.fromEntries(
    KST_FORMAT.formatToParts(new Date(iso)).map((p) => [p.type, p.value]),
  )
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`
}

const KST_WEEKDAY = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  weekday: 'short',
})

/** 목록용 짧은 날짜 `MM.DD (요일)`. 한 기수 안에서는 연도가 군더더기다. */
export function formatKstDay(iso: string): string {
  return `${formatKstDateTime(iso).slice(5, 10)} (${KST_WEEKDAY.format(new Date(iso))})`
}

/** 행사 일시 `YYYY.MM.DD (요일) HH:mm~HH:mm`. 종료가 없으면 시작만 적는다. */
export function formatKstRange(start: string, end: string | null): string {
  const [date, time] = formatKstDateTime(start).split(' ')
  const until = end ? `~${formatKstDateTime(end).slice(11)}` : ''
  return `${date} (${KST_WEEKDAY.format(new Date(start))}) ${time}${until}`
}

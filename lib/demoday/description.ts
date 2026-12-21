import { formatKstRange } from '@/lib/utils/format-date'
import { isDemodayEnded, type DemodayEvent } from './queries'

/** 검색 결과와 공유 카드에 나가는 설명. 예정된 회차가 있으면 일시와 장소를 앞에 둔다. */
export function demodayDescription(event: DemodayEvent | null, fallback: string): string {
  if (!event?.event_date || isDemodayEnded(event)) return fallback
  const when = formatKstRange(event.event_date, event.event_end_date)
  const where = event.location ? `, ${event.location}` : ''
  return `${when}${where}. 연세대학교 창업학회 VERY ${event.volume}기 창업팀이 한 학기 동안 만든 사업을 발표합니다.`
}

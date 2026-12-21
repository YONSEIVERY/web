type Dates = { event_date: string | null; event_end_date: string | null }
type Window = Dates & { register_open: boolean; register_deadline: string | null }

/** 행사 종료 여부. 렌더 순수성 린트를 피해 lib에서 판정한다. */
export function isDemodayEnded(event: Dates | null, now = Date.now()): boolean {
  const end = event?.event_end_date ?? event?.event_date
  return end ? now > new Date(end).getTime() : false
}

/** 신청 마감 시각이 지났는지. 23:59 마감이면 23:59분이 끝날 때까지 받는다. */
export function isRegisterPastDeadline(event: Window, now = Date.now()): boolean {
  if (!event.register_deadline) return false
  return now >= new Date(event.register_deadline).getTime() + 60_000
}

/** 지금 참관 신청을 받는지. 화면과 서버 액션이 같은 판정을 쓴다. */
export function isRegisterOpen(event: Window | null, now = Date.now()): boolean {
  if (!event?.register_open) return false
  return !isDemodayEnded(event, now) && !isRegisterPastDeadline(event, now)
}

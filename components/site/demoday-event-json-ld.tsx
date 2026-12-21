import { DEMODAY } from '@/lib/content/demoday'
import type { DemodayEvent } from '@/lib/demoday/queries'

/** 검색 엔진이 행사 이름·일시·장소를 읽는 schema.org Event. 화면에는 보이지 않는다. */
export function DemodayEventJsonLd({ event }: { event: DemodayEvent }) {
  if (!event.event_date || !event.location) return null
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: `VERY ${event.volume}기 데모데이 ${DEMODAY.hero.eventTitle}`,
    description:
      '연세대학교 창업학회 VERY의 창업팀이 한 학기 동안 만든 사업을 발표하는 데모데이입니다.',
    startDate: event.event_date,
    ...(event.event_end_date ? { endDate: event.event_end_date } : {}),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: event.location,
      address: event.location_note ?? event.location,
    },
    image: [event.poster_url ?? 'https://yonseivery.com/opengraph-image.png'],
    url: 'https://yonseivery.com/demoday',
    organizer: {
      '@type': 'Organization',
      name: '연세대학교 창업학회 VERY',
      url: 'https://yonseivery.com',
    },
  }
  return (
    <script
      type="application/ld+json"
      // 어드민이 적은 장소 문구가 들어가므로 태그를 닫는 문자를 막는다.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

import { NextResponse } from 'next/server'
import { requireLead } from '@/lib/admin/is-admin'
import { formatKstDateTime } from '@/lib/utils/format-date'
import {
  getDemodayAttendees,
  getDemodayById,
} from '@/lib/demoday/queries'

export const dynamic = 'force-dynamic'

const HEADERS = [
  '접수 시각',
  '이름',
  '소속',
  '연락처',
  '이메일',
  '역할',
  'VERY 동문',
  '동문 기수',
  '뒷풀이',
  '참가 목적',
  '알게된 경로',
  '한 줄 소개',
  '네트워킹',
  '촬영 동의',
  '소식 수신',
  '문의',
]

function csvCell(value: string) {
  // 수식 주입 방어: 엑셀은 =, +, -, @ 로 시작하는 셀을 수식으로 해석한다.
  const guarded = /^[=+\-@]/.test(value) ? `'${value}` : value
  if (/[",\n]/.test(guarded)) {
    return `"${guarded.replace(/"/g, '""')}"`
  }
  return guarded
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireLead()
  } catch {
    return new NextResponse('unauthorized', { status: 401 })
  }
  const { id } = await params
  const event = await getDemodayById(id)
  if (!event) return new NextResponse('not found', { status: 404 })
  const attendees = await getDemodayAttendees(id)

  const rows = attendees.map((a) =>
    [
      formatKstDateTime(a.created_at),
      a.name,
      a.affiliation,
      a.phone,
      a.email,
      a.role,
      a.is_very_alumni ? '예' : '아니요',
      a.very_cohort == null ? '' : String(a.very_cohort),
      a.attend_afterparty == null
        ? ''
        : a.attend_afterparty
          ? '참석'
          : '불참',
      a.purposes.join(' | '),
      a.referral_sources.join(' | '),
      a.one_liner ?? '',
      a.attend_networking == null
        ? ''
        : a.attend_networking
          ? '참여'
          : '불참',
      a.photo_consent ? '동의' : '',
      a.news_consent ? '동의' : '',
      a.inquiry ?? '',
    ].map(csvCell),
  )
  const body = [HEADERS.map(csvCell), ...rows]
    .map((r) => r.join(','))
    .join('\n')
  // 엑셀 한글 호환을 위해 UTF-8 BOM
  const csv = '\uFEFF' + body

  return new NextResponse(csv, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="demoday-vol${event.volume}-${event.semester}-attendees.csv"`,
    },
  })
}

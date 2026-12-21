import Link from 'next/link'
import type { Route } from 'next'
import { notFound } from 'next/navigation'
import {
  getDemodayAttendees,
  getDemodayById,
} from '@/lib/demoday/queries'
import { ExportAttendeesButtons } from '@/components/admin/demoday/export-buttons'
import { LeadOnly } from '@/components/admin/lead-only'
import { formatKstDateTime } from '@/lib/utils/format-date'

export const dynamic = 'force-dynamic'

export default async function AdminDemodayAttendeesPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [event, attendees] = await Promise.all([
    getDemodayById(id),
    getDemodayAttendees(id),
  ])
  if (!event) notFound()

  return (
    <div>
      <h1 className="font-display text-2xl font-bold tracking-tight text-fg-primary md:text-3xl">
        신청자 명단 · 총 {attendees.length}명
      </h1>
      <p className="mt-2 text-sm text-fg-subtle">
        <Link
          href={`/admin/demoday/${event.id}` as Route}
          className="underline"
        >
          ← 회차 편집
        </Link>
      </p>

      <div className="mt-6">
        <LeadOnly>
          <ExportAttendeesButtons eventId={event.id} />
        </LeadOnly>
      </div>

      <div className="mt-10 overflow-x-auto">
      <table className="w-full min-w-[1640px] text-sm">
        <thead className="border-b border-border">
          <tr className="text-left">
            <Th>접수</Th>
            <Th>이름</Th>
            <Th>소속</Th>
            <Th>연락처</Th>
            <Th>이메일</Th>
            <Th>역할</Th>
            <Th>VERY 동문</Th>
            <Th>뒷풀이</Th>
            <Th>목적</Th>
            <Th>알게된 경로</Th>
            <Th>한 줄 소개</Th>
            <Th>네트워킹</Th>
            <Th>촬영 동의</Th>
            <Th>소식 수신</Th>
            <Th>문의</Th>
          </tr>
        </thead>
        <tbody>
          {attendees.map((a) => (
            <tr key={a.id} className="border-b border-border align-top">
              <Td>{formatKstDateTime(a.created_at)}</Td>
              <Td>{a.name}</Td>
              <Td>{a.affiliation}</Td>
              <Td>{a.phone}</Td>
              <Td>{a.email}</Td>
              <Td>{a.role}</Td>
              <Td>
                {a.is_very_alumni
                  ? a.very_cohort
                    ? `${a.very_cohort}기`
                    : '예'
                  : '아니요'}
              </Td>
              <Td>
                {a.attend_afterparty == null
                  ? '-'
                  : a.attend_afterparty
                    ? '참석'
                    : '불참'}
              </Td>
              <Td>{a.purposes.join(', ')}</Td>
              <Td>{a.referral_sources.join(', ')}</Td>
              <Td>{a.one_liner ?? '-'}</Td>
              <Td>
                {a.attend_networking == null
                  ? '-'
                  : a.attend_networking
                    ? '참여'
                    : '불참'}
              </Td>
              <Td>{a.photo_consent ? '동의' : '-'}</Td>
              <Td>{a.news_consent ? '동의' : '-'}</Td>
              <Td>{a.inquiry ?? '-'}</Td>
            </tr>
          ))}
          {attendees.length === 0 && (
            <tr>
              <Td colSpan={15}>
                <p className="py-12 text-center text-fg-muted">
                  아직 신청자가 없습니다.
                </p>
              </Td>
            </tr>
          )}
        </tbody>
      </table>
      </div>
    </div>
  )
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="ui-meta text-fg-muted py-3 pr-4">
      {children}
    </th>
  )
}
function Td({
  children,
  colSpan,
}: {
  children: React.ReactNode
  colSpan?: number
}) {
  return (
    <td colSpan={colSpan} className="py-4 pr-4 text-fg-subtle">
      {children}
    </td>
  )
}

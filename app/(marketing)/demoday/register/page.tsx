import { pageMeta } from '@/lib/content/shared-metadata'
import type { Route } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  getCurrentDemoday,
  isDemodayEnded,
  isRegisterOpen,
  isRegisterPastDeadline,
} from '@/lib/demoday/queries'
import { formatKstRange } from '@/lib/utils/format-date'
import { DEMODAY } from '@/lib/content/demoday'
import { SITE } from '@/lib/content/site'
import { demodayDescription } from '@/lib/demoday/description'
import { DemodayTimetable } from '@/components/site/demoday-timetable'
import { DemodayAttendeeForm } from '@/components/forms/demoday-attendee-form'
import stagePhoto from '@/public/photos/vol43-demoday.jpg'

export const dynamic = 'force-dynamic'

export async function generateMetadata() {
  const current = await getCurrentDemoday()
  return pageMeta({
    title: current
      ? `${current.volume}기 데모데이 ${DEMODAY.hero.eventTitle} 참관 신청`
      : '데모데이 참관 신청',
    description: demodayDescription(
      current,
      'VERY 데모데이 참관 신청. 한 학기 동안 다진 IR 피칭을 결산 무대에서 직접 관람하실 수 있습니다.',
    ),
    path: '/demoday/register',
    imageUrl: isDemodayEnded(current) ? null : current?.poster_url,
  })
}

export default async function DemodayRegisterPage() {
  const current = await getCurrentDemoday()
  if (!current) notFound()

  if (!isRegisterOpen(current)) {
    // 행사 전에 마감 시각만 지난 경우. 아직 오려는 사람이 있을 수 있어 문의처를 안내한다.
    const closed = isRegisterPastDeadline(current) && !isDemodayEnded(current)
    return (
      <main className="pt-14 md:pt-16">
        <section className="px-6 pt-20 pb-24 md:px-10 md:pt-24 md:pb-32">
          <p className="ui-label text-fg-muted">VERY {current.volume}기 데모데이</p>
          <h1 className="font-display text-fg-primary mt-3 text-3xl font-bold tracking-tight md:text-5xl">
            {closed ? '참관 신청이 마감되었습니다' : '지금은 신청을 받지 않습니다'}
          </h1>
          <p className="font-display text-fg-subtle mt-5 max-w-[52ch] text-base leading-[1.75] md:text-lg">
            {closed
              ? `참관 문의는 ${SITE.email}으로 보내주세요.`
              : '일정은 인스타그램에 가장 먼저 올라갑니다.'}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href={'/demoday' as Route} className="btn btn-primary">
              데모데이 페이지로
            </Link>
            <a
              href={SITE.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              @very_yonsei
            </a>
          </div>
        </section>
      </main>
    )
  }

  // 서버 로컬 시간을 쓰면 Vercel(UTC)에서 행사 시각이 9시간 이르게 보인다.
  // 공용 KST 포맷터로 통일한다.
  const dateLine = current.event_date
    ? formatKstRange(current.event_date, current.event_end_date)
    : null

  return (
    <main className="pt-14 md:pt-16">
      {/* 왼쪽은 행사 정보, 오른쪽은 신청서. 폼이 길어 스크롤하는 동안에도
          언제 어디서 하는 행사인지 계속 보이도록 정보 쪽을 고정한다. */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 pt-8 pb-28 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14 lg:pt-14 lg:pb-36">
        <div>
          <div className="lg:sticky lg:top-24">
            {current.poster_url ? (
              // 세로 포스터를 그대로 두면 행사 정보가 화면 밖으로 밀린다. 가운데만 보인다.
              <Image
                src={current.poster_url}
                alt={`VERY ${current.volume}기 데모데이 포스터`}
                width={1200}
                height={900}
                priority
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
            ) : (
              <Image
                src={stagePhoto}
                alt="지난 43기 데모데이를 마친 학회원 단체사진"
                priority
                placeholder="blur"
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="aspect-[16/9] w-full rounded-2xl object-cover"
              />
            )}
            <h1 className="font-display text-fg-primary mt-7 text-[1.75rem] leading-[1.25] font-bold tracking-tight sm:text-4xl">
              VERY {current.volume}기 데모데이
              <br />
              {DEMODAY.hero.eventTitle} 참관 신청
            </h1>
            <p className="font-display text-fg-subtle mt-4 text-base leading-[1.75]">
              {current.intro_text ?? DEMODAY.hero.subline}
            </p>

            <dl className="font-display mt-7 grid gap-4">
              {dateLine && <InfoRow label="일시">{dateLine}</InfoRow>}
              {current.location && (
                <InfoRow label="장소">
                  {current.location}
                  {current.location_note && (
                    <span className="text-fg-subtle mt-0.5 block text-sm font-normal">
                      {current.location_note}
                    </span>
                  )}
                </InfoRow>
              )}
              {current.register_deadline && (
                <InfoRow label="마감">
                  {formatKstRange(current.register_deadline, null)}까지
                </InfoRow>
              )}
              <InfoRow label="문의">
                <a
                  href={`mailto:${SITE.email}`}
                  className="hover:decoration-fg-primary underline decoration-white/30 underline-offset-4 transition-colors"
                >
                  {SITE.email}
                </a>
              </InfoRow>
            </dl>

            {current.schedule.length > 0 && (
              <details className="card group mt-7 px-5 py-1">
                <summary className="ui-label text-fg-primary flex min-h-12 cursor-pointer list-none items-center justify-between [&::-webkit-details-marker]:hidden">
                  타임테이블
                  <span className="ui-meta text-fg-muted group-open:hidden">펼치기</span>
                  <span className="ui-meta text-fg-muted hidden group-open:inline">접기</span>
                </summary>
                <DemodayTimetable schedule={current.schedule} compact className="pb-4" />
              </details>
            )}

            <ul className="ui-meta text-fg-muted mt-6 grid gap-1.5 leading-relaxed">
              <li>좌석 수에 따라 신청이 일찍 마감될 수 있습니다.</li>
              <li>행사 중 기록과 홍보를 위해 사진과 영상을 촬영합니다.</li>
            </ul>
          </div>
        </div>

        <DemodayAttendeeForm
          purposes={[...current.form_choices.purposes]}
          roles={[...current.form_choices.roles]}
          sources={[...current.form_choices.sources]}
          afterpartyEnabled={current.afterparty_field_enabled}
          dateLine={dateLine}
        />
      </div>
    </main>
  )
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-5">
      <dt className="text-fg-muted w-9 shrink-0 pt-0.5 text-sm">{label}</dt>
      <dd className="text-fg-primary min-w-0 text-base font-semibold tracking-tight break-words tabular-nums">
        {children}
      </dd>
    </div>
  )
}

import { pageMeta } from '@/lib/content/shared-metadata'
import Image from 'next/image'
import Link from 'next/link'
import type { Route } from 'next'
import { DEMODAY } from '@/lib/content/demoday'
import {
  getCurrentDemoday,
  getDemodayVolumes,
  isDemodayEnded,
  isRegisterOpen,
  type DemodayEvent,
  type DemodayScheduleItem,
} from '@/lib/demoday/queries'
import { DemodayEventJsonLd } from '@/components/site/demoday-event-json-ld'
import { DemodayTimetable } from '@/components/site/demoday-timetable'
import { demodayDescription } from '@/lib/demoday/description'
import { formatKstDateTime, formatKstRange } from '@/lib/utils/format-date'
import stagePhoto from '@/public/photos/vol43-pitch.jpg'

export const dynamic = 'force-dynamic'

export async function generateMetadata() {
  const current = await getCurrentDemoday()
  return pageMeta({
    title: current ? `${current.volume}기 데모데이` : '데모데이',
    description: demodayDescription(
      current,
      'VERY의 학기 말 데모데이. 학회의 모든 창업팀이 한 무대에 올라 IR 피칭으로 한 학기를 결산하는 자리.',
    ),
    path: '/demoday',
    imageUrl: isDemodayEnded(current) ? null : current?.poster_url,
  })
}

const SEMESTER_LABEL: Record<string, string> = {
  '1학기': '1',
  '2학기': '2',
}

function formatVolumeMono(event: DemodayEvent) {
  const year = formatVolumeYear(event)
  const sem = SEMESTER_LABEL[event.semester] ?? '1'
  return year
    ? `Demoday · Vol.${event.volume} / ${year}-${sem}`
    : `Demoday · Vol.${event.volume} / ${event.semester}`
}

/** 학년도. 2학기 데모데이는 이듬해 1~2월에 해도 전년도 2학기로 적는다. */
function formatVolumeYear(event: DemodayEvent): number | null {
  if (!event.event_date) return null
  const kst = formatKstDateTime(event.event_date)
  const year = Number(kst.slice(0, 4))
  const month = Number(kst.slice(5, 7))
  return event.semester === '2학기' && month <= 2 ? year - 1 : year
}

export default async function DemodayPage() {
  const [current, volumes] = await Promise.all([getCurrentDemoday(), getDemodayVolumes()])
  const ended = isDemodayEnded(current)
  return (
    <main className="pt-14 md:pt-16">
      {current && !ended && <DemodayEventJsonLd event={current} />}
      <DemodayHero current={current} ended={ended} />
      <AboutSection />
      <FormatSection />
      {current && current.schedule.length > 0 && !ended && (
        <ScheduleSection schedule={current.schedule} />
      )}
      <VolumesSection volumes={volumes} />
      <AudienceSection ended={ended} />
      <ClosingSection current={current} />
    </main>
  )
}

function DemodayHero({ current, ended }: { current: DemodayEvent | null; ended: boolean }) {
  const { eventTitle, headlineLine1, headlineLine2, subline } = DEMODAY.hero
  const eyebrow = current ? `${formatVolumeMono(current)}${ended ? ' · ENDED' : ''}` : 'Demoday'
  const headline = current ? `VERY ${current.volume}기 데모데이` : headlineLine1
  const endedNote =
    ended && current ? DEMODAY.hero.endedNote.replace('{next}', String(current.volume + 1)) : null
  const dateLine = current?.event_date
    ? formatKstRange(current.event_date, current.event_end_date)
    : null
  const location = current?.location ?? null
  const locationNote = current?.location_note ?? null
  const introText = current?.intro_text ?? subline
  const showRegister = isRegisterOpen(current)
  const deadlineLine =
    showRegister && current?.register_deadline
      ? `${formatKstRange(current.register_deadline, null)}까지`
      : null
  return (
    <section className="about-hero relative px-6 pt-28 pb-24 md:px-10 md:pt-44 md:pb-32">
      <div className="md:grid md:grid-cols-12 md:items-start md:gap-x-10 lg:gap-x-16">
        <div className="md:col-span-7">
          <p translate="no" className="eyebrow about-anim-eyebrow text-fg-muted flex items-center">
            <span aria-hidden className="bg-fg-muted mr-3 inline-block h-px w-8" />
            {eyebrow}
          </p>
          <h1
            translate="no"
            className="about-anim-headline text-fg-primary mt-4 block font-sans font-bold tracking-tight md:mt-6"
          >
            <span className="block text-[14.5vw] leading-[0.95] whitespace-nowrap md:text-[min(8.4vw,8.25rem)]">
              {eventTitle}
            </span>
          </h1>
          <p className="about-anim-subline font-display text-fg-primary mt-6 font-bold tracking-tight md:mt-8">
            <span className="block text-[clamp(1.75rem,_4.5vw,_3rem)] leading-[1.15]">
              {headline}
            </span>
            {headlineLine2 && (
              <span className="text-fg-subtle block text-[clamp(1.75rem,_4.5vw,_3rem)] leading-[1.15]">
                {headlineLine2}
              </span>
            )}
          </p>
          <p
            translate="no"
            className="about-anim-subline font-display text-fg-subtle mt-8 max-w-[58ch] text-base leading-[1.75] md:mt-10 md:text-lg"
          >
            {introText}
          </p>
          {(dateLine || location || locationNote || showRegister || endedNote) && (
            <div className="about-anim-meta mt-10 flex flex-col gap-5 md:mt-12 md:gap-6">
              {(dateLine || location) && (
                <dl className="font-display grid gap-x-10 gap-y-4 sm:grid-cols-[auto_1fr]">
                  {dateLine && (
                    <div>
                      <dt className="ui-meta text-fg-muted">일시</dt>
                      <dd className="text-fg-primary mt-1 text-lg font-semibold tracking-tight tabular-nums">
                        {dateLine}
                      </dd>
                    </div>
                  )}
                  {location && (
                    <div>
                      <dt className="ui-meta text-fg-muted">장소</dt>
                      <dd className="text-fg-primary mt-1 text-lg font-semibold tracking-tight">
                        {location}
                        {locationNote && (
                          <span className="text-fg-subtle mt-0.5 block text-sm font-normal">
                            {locationNote}
                          </span>
                        )}
                      </dd>
                    </div>
                  )}
                  {deadlineLine && (
                    <div className="sm:col-span-2">
                      <dt className="ui-meta text-fg-muted">신청 마감</dt>
                      <dd className="text-fg-primary mt-1 text-lg font-semibold tracking-tight tabular-nums">
                        {deadlineLine}
                      </dd>
                    </div>
                  )}
                </dl>
              )}
              {endedNote && (
                <p className="border-fg-muted font-display text-fg-subtle max-w-[52ch] border-l pl-4 text-sm leading-[1.8] md:text-base">
                  {endedNote}
                </p>
              )}
              {showRegister && (
                <div>
                  <Link
                    href={'/demoday/register' as Route}
                    translate="no"
                    className="btn btn-primary min-h-13 px-9"
                  >
                    참관 신청
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
        {/* 포스터가 올라오기 전에는 지난 회차 현장 사진이 자리를 맡는다. */}
        <div className="about-anim-meta mt-12 md:col-span-5 md:mt-2">
          {current?.poster_url ? (
            // 원본이 1MB를 넘어 next/image로 줄여 보낸다. 크기 값은 비율 자리만 잡고,
            // 실제 높이는 올라온 포스터를 따른다.
            <Image
              src={current.poster_url}
              alt={`VERY ${current.volume}기 데모데이 포스터`}
              width={1500}
              height={1800}
              priority
              sizes="(max-width: 768px) 100vw, 42vw"
              className="h-auto w-full rounded-2xl"
            />
          ) : (
            <figure>
              <Image
                src={stagePhoto}
                alt="43기 데모데이 무대에서 마이크를 잡은 발표자"
                priority
                placeholder="blur"
                sizes="(max-width: 768px) 100vw, 42vw"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
              <figcaption className="ui-meta text-fg-muted mt-3">지난 43기 데모데이</figcaption>
            </figure>
          )}
        </div>
      </div>
    </section>
  )
}

function AboutSection() {
  const { title, body } = DEMODAY.about
  return (
    <section className="about-section relative grid grid-cols-12 gap-x-8 px-6 py-24 md:gap-x-12 md:px-10 md:py-32">
      <div className="col-span-12 md:col-span-8 md:col-start-3">
        <h2 className="about-anim-title font-display text-fg-primary text-[clamp(2rem,_5vw,_3.5rem)] leading-[1.1] font-bold tracking-tight">
          {title}
        </h2>
        <p className="about-anim-body text-fg-subtle mt-6 max-w-[58ch] text-base leading-[1.8] md:text-lg">
          {body}
        </p>
      </div>
    </section>
  )
}

function FormatSection() {
  const { title, body, stats } = DEMODAY.format
  return (
    <section className="about-section relative grid grid-cols-12 gap-x-8 px-6 py-24 md:gap-x-12 md:px-10 md:py-32">
      <div className="col-span-12 md:col-span-8 md:col-start-3">
        <h2 className="about-anim-title font-display text-fg-primary text-[clamp(1.75rem,_4vw,_2.75rem)] leading-[1.15] font-bold tracking-tight">
          {title}
        </h2>
        <p className="about-anim-body text-fg-subtle mt-6 max-w-[58ch] text-base leading-[1.8] md:text-lg">
          {body}
        </p>
        <ul className="about-anim-meta border-border mt-12 grid grid-cols-1 gap-x-8 gap-y-10 border-t pt-10 md:grid-cols-3">
          {stats.map((s) => (
            <li key={s.label} className="flex flex-col gap-2">
              <span
                translate="no"
                className="font-display text-fg-primary text-[clamp(2.5rem,_5vw,_4rem)] leading-[0.95] font-bold tracking-tight whitespace-nowrap"
              >
                {s.value}
              </span>
              <span translate="no" className="eyebrow text-fg-primary">
                {s.label}
              </span>
              <span className="font-display text-fg-subtle text-sm leading-[1.6]">{s.note}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function ScheduleSection({ schedule }: { schedule: DemodayScheduleItem[] }) {
  const { title } = DEMODAY.schedule
  return (
    <section className="about-section relative grid grid-cols-12 gap-x-8 px-6 py-24 md:gap-x-12 md:px-10 md:py-32">
      <div className="col-span-12 md:col-span-8 md:col-start-3">
        <h2 className="about-anim-title font-display text-fg-primary text-[clamp(1.75rem,_4vw,_2.75rem)] leading-[1.15] font-bold tracking-tight">
          {title}
        </h2>
        <DemodayTimetable schedule={schedule} className="about-anim-meta mt-10" />
      </div>
    </section>
  )
}

function VolumesSection({ volumes }: { volumes: DemodayEvent[] }) {
  const { title } = DEMODAY.volumes
  if (volumes.length === 0) return null
  return (
    <section className="about-section relative grid grid-cols-12 gap-x-8 px-6 py-24 md:gap-x-12 md:px-10 md:py-32">
      <div className="col-span-12 md:col-span-8 md:col-start-3">
        <h2 className="about-anim-title font-display text-fg-primary text-[clamp(1.75rem,_4vw,_2.75rem)] leading-[1.15] font-bold tracking-tight">
          {title}
        </h2>
        <ul className="about-anim-meta border-border mt-12 flex flex-col border-t">
          {volumes.map((v) => {
            const status = v.is_current
              ? isDemodayEnded(v)
                ? 'ENDED'
                : isRegisterOpen(v)
                  ? 'OPEN'
                  : 'UPCOMING'
              : 'CLOSED'
            const year = formatVolumeYear(v)
            return (
              <li
                key={v.id}
                className="border-border grid grid-cols-12 items-baseline gap-x-4 border-b py-8 md:gap-x-8 md:py-10"
              >
                <span
                  translate="no"
                  className="font-display text-fg-primary col-span-4 text-2xl font-bold tracking-tight md:col-span-2 md:text-3xl"
                >
                  VOL.{v.volume}
                </span>
                <span translate="no" className="ui-meta text-fg-muted col-span-3 md:col-span-1">
                  {year ?? '-'}
                </span>
                <span
                  translate="no"
                  className={`eyebrow col-span-5 md:col-span-2 ${
                    status === 'CLOSED' || status === 'ENDED' ? 'text-fg-muted' : 'text-accent-text'
                  }`}
                >
                  {status}
                </span>
                <div className="col-span-12 mt-3 md:col-span-7 md:mt-0">
                  <p className="font-display text-fg-primary text-base font-bold tracking-tight md:text-lg">
                    {v.semester}
                  </p>
                  {v.intro_text && (
                    <p className="text-fg-subtle mt-1 max-w-[58ch] text-sm leading-[1.7] md:text-base">
                      {v.intro_text}
                    </p>
                  )}
                  <Link
                    href={`/cohorts/${v.volume}` as Route}
                    translate="no"
                    className="eyebrow text-fg-muted hover:text-fg-primary mt-3 inline-flex items-center gap-2 transition-colors"
                  >
                    Members
                    <span aria-hidden>→</span>
                  </Link>
                </div>
                {v.group_photo_url && (
                  <div className="col-span-12 mt-5 md:col-span-10 md:col-start-3 md:mt-6">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={v.group_photo_url}
                      alt={`Vol.${v.volume} 데모데이 단체사진`}
                      className="w-full rounded-xl"
                    />
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

function AudienceSection({ ended }: { ended: boolean }) {
  const { title: liveTitle, titleEnded, items } = DEMODAY.audience
  const title = ended ? titleEnded : liveTitle
  return (
    <section className="about-section relative grid grid-cols-12 gap-x-8 px-6 py-24 md:gap-x-12 md:px-10 md:py-32">
      <div className="col-span-12 md:col-span-8 md:col-start-3">
        <h2 className="about-anim-title font-display text-fg-primary text-[clamp(1.75rem,_4vw,_2.75rem)] leading-[1.15] font-bold tracking-tight">
          {title}
        </h2>
        <ul className="about-anim-meta border-border mt-12 grid grid-cols-1 gap-8 border-t pt-10 md:grid-cols-3 md:gap-10">
          {items.map((item) => (
            <li key={item.mono} className="flex flex-col gap-3">
              <span translate="no" className="eyebrow text-fg-primary flex items-center">
                <span aria-hidden className="bg-fg-primary mr-3 inline-block h-px w-6" />
                {item.mono}
              </span>
              <p className="font-display text-fg-primary text-lg font-bold tracking-tight md:text-xl">
                {item.title}
              </p>
              <p className="text-fg-subtle max-w-[36ch] text-sm leading-[1.7] md:text-base">
                {item.body}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function ClosingSection({ current }: { current: DemodayEvent | null }) {
  const { title, body, primary, secondary } = DEMODAY.closing
  const registerOpen = isRegisterOpen(current)
  return (
    <section className="about-section relative grid grid-cols-12 gap-x-8 px-6 py-32 md:gap-x-12 md:px-10 md:py-40">
      <div className="col-span-12 md:col-span-8 md:col-start-3">
        <h2 className="about-anim-title font-display text-fg-primary text-[clamp(2rem,_5vw,_3.5rem)] leading-[1.1] font-bold tracking-tight">
          {title}
        </h2>
        <p className="about-anim-body text-fg-subtle mt-6 max-w-[52ch] text-base leading-[1.8] md:text-lg">
          {body}
        </p>
        <div className="about-anim-meta mt-10 flex flex-wrap items-center gap-6 md:gap-8">
          {registerOpen && (
            <Link
              href={'/demoday/register' as Route}
              translate="no"
              className="btn btn-primary min-h-13 px-9"
            >
              참관 신청
            </Link>
          )}
          <Link href={primary.href as Route} translate="no" className="btn btn-secondary">
            {primary.label}
          </Link>
          <a
            href={secondary.href}
            target="_blank"
            rel="noopener noreferrer"
            translate="no"
            className="eyebrow text-fg-muted hover:text-fg-primary inline-flex items-center gap-2 transition-colors"
          >
            {secondary.label}
            <span aria-hidden>↗</span>
          </a>
        </div>
      </div>
    </section>
  )
}

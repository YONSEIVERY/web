import Link from 'next/link'
import type { Route } from 'next'
import { notFound } from 'next/navigation'
import { requireExec } from '@/lib/portal/auth'
import { getSessionById } from '@/lib/portal/queries'
import { updateSession } from '@/app/members/actions/portal'
import { SessionForm } from '@/components/portal/session-form'
import { SessionMaterials } from '@/components/portal/session-materials'
import { MaterialUploader } from '@/components/portal/material-uploader'
import { DeleteButton } from '@/components/admin/delete-button'

export const dynamic = 'force-dynamic'

export default async function EditSessionPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireExec()
  const { id } = await params
  const session = await getSessionById(id)
  if (!session) notFound()

  return (
    <div>
      <h1 className="font-display text-2xl font-bold tracking-tight text-fg-primary md:text-3xl">
        {session.title}
      </h1>
      <div className="mb-10 mt-4 flex flex-wrap gap-6">
        <Link
          href={`/members/sessions/${session.id}` as Route}
          className="ui-label text-fg-subtle underline hover:text-fg-primary"
        >
          학회원 화면으로 보기
        </Link>
        <Link
          href={'/members/manage/sessions' as Route}
          className="ui-label text-fg-subtle underline hover:text-fg-primary"
        >
          ← 목록
        </Link>
      </div>

      <SessionForm
        action={updateSession}
        session={session}
        defaultCohort={session.cohort}
        submitLabel="저장"
      />

      {/* 자료 첨부는 SessionForm 바깥이다. 파일은 폼 제출이 아니라 서명
          업로드로 즉시 올라가고, form 안에 두면 중첩 폼이 된다. */}
      <section className="mt-14 max-w-3xl border-t border-border pt-10">
        <h2 className="font-display text-lg font-bold tracking-tight text-fg-primary">
          자료 관리
        </h2>
        <p className="mt-2 text-xs text-fg-muted">
          여기 올린 파일은 세션 안내글 아래에 붙어 학회원이 내려받습니다.
          저장 버튼과 무관하게 즉시 반영됩니다.
        </p>
        <div className="mt-6">
          <MaterialUploader sessionId={session.id} />
        </div>
        <div className="mt-8">
          <SessionMaterials sessionId={session.id} manage />
        </div>
      </section>

      <section className="mt-12 max-w-3xl rounded-2xl border border-red-400/30 bg-red-500/5 p-6">
        <h2
          className="font-display text-lg font-bold tracking-tight text-red-400">
          삭제
        </h2>
        {/* 0025 이후 출결이나 기록이 딸린 세션은 DB가 삭제를 막는다.
            "함께 사라진다"는 옛 CASCADE 시절 문구라 사실과 다르다. */}
        <p className="mt-2 text-xs text-fg-muted">
          출결, 학회원 기록, 자료, 제출물 중 하나라도 딸린 세션은 삭제되지
          않습니다. 그런 기록이 없는 세션만 삭제되며, 삭제는 복구할 수
          없습니다. 지난 세션을 정리하려면 삭제 대신 비공개(초안)로 돌리세요.
        </p>
        <div className="mt-4">
          <DeleteButton
            kind="club_session"
            id={session.id}
            label={`${session.week !== null ? `${session.week}주차 · ` : ''}${session.title}`}
          />
        </div>
      </section>
    </div>
  )
}

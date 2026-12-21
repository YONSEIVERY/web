import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Route } from 'next'
import { getSponsorById } from '@/lib/sponsors/queries'
import { SponsorForm } from '@/components/admin/sponsors/sponsor-form'
import { DeleteSponsorForm } from '@/components/admin/sponsors/delete-sponsor-form'
import { LeadOnly } from '@/components/admin/lead-only'

export const dynamic = 'force-dynamic'

export default async function AdminSponsorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const sponsor = await getSponsorById(id)
  if (!sponsor) notFound()

  return (
    <div>
      <h1 className="font-display text-2xl font-bold tracking-tight text-fg-primary md:text-3xl">{sponsor.name}</h1>
      <p className="mt-2 text-sm text-fg-subtle">
        <Link href={'/admin/sponsors' as Route} className="underline">
          ← 후원자 목록
        </Link>
      </p>

      <section className="card mt-10 max-w-2xl p-6">
        <h2
          className="font-display text-lg font-bold tracking-tight text-fg-primary">
          기본 정보
        </h2>
        <SponsorForm
          initial={{
            id: sponsor.id,
            name: sponsor.name,
            kind: sponsor.kind,
            category: sponsor.category,
            cohort_label: sponsor.cohort_label ?? '',
            note: sponsor.note ?? '',
            order_index: sponsor.order_index,
          }}
        />
      </section>

      <section className="mt-10 max-w-2xl rounded-2xl border border-red-400/30 bg-red-500/5 p-6">
        <h2
          className="font-display text-lg font-bold tracking-tight text-red-400">
          삭제
        </h2>
        <p className="mt-2 text-xs text-fg-muted">
          이 후원자를 명단에서 완전히 삭제합니다.
        </p>
        <LeadOnly
          fallback={
            <p className="mt-3 text-xs text-fg-muted">
              삭제는 학회장단만 할 수 있습니다.
            </p>
          }
        >
          <DeleteSponsorForm id={sponsor.id} />
        </LeadOnly>
      </section>
    </div>
  )
}

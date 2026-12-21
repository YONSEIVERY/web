import Link from 'next/link'
import type { Route } from 'next'
import { SponsorForm } from '@/components/admin/sponsors/sponsor-form'

export const dynamic = 'force-dynamic'

export default function NewSponsorPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold tracking-tight text-fg-primary md:text-3xl">
        후원자 추가
      </h1>
      <p className="mt-2 text-sm text-fg-subtle">
        <Link href={'/admin/sponsors' as Route} className="underline">
          ← 후원자 목록
        </Link>
      </p>

      <SponsorForm
        initial={{
          name: '',
          kind: 'individual',
          category: 'prize',
          cohort_label: '',
          note: '',
          order_index: 0,
        }}
      />
    </div>
  )
}

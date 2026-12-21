import { pageMeta } from '@/lib/content/shared-metadata'
import { AlumniRegistrationForm } from '@/components/forms/alumni-registration-form'

export const metadata = pageMeta({
  title: '알럼나이 등록',
  description: '연세대학교 창업학회 VERY 알럼나이 등록.',
  path: '/alumni/register',
})

export default function RegisterPage() {
  return (
    <main className="px-6 md:px-10 py-24 md:py-32">
      <div className="mx-auto max-w-2xl">
        <p
          translate="no"
          className="eyebrow text-fg-primary"
        >
          ALUMNI · REGISTER
        </p>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-fg-primary md:text-5xl">
          알럼나이 등록
        </h1>
        <p className="mt-4 font-display text-base text-fg-subtle">
          VERY 출신이라면 누구나 등록하실 수 있습니다. 창업한 회사가 있다면 함께
          등록해주세요. 회장단 승인 후 공개됩니다.
        </p>
        <div className="mt-12">
          <AlumniRegistrationForm />
        </div>
      </div>
    </main>
  )
}

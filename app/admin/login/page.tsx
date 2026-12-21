import type { Metadata } from 'next'
import { SignInButton } from './signin-button'

export const metadata: Metadata = {
  title: '어드민 로그인',
  robots: 'noindex',
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="card w-full max-w-sm p-10">
        <h1 className="font-display text-2xl text-fg-primary">로그인</h1>
        {error === 'unauthorized' && (
          <p className="ui-label mt-4 text-red-400">
            ▲ 화이트리스트에 등록되지 않은 계정입니다.
          </p>
        )}
        <div className="mt-8">
          <SignInButton />
        </div>
        <p className="mt-6 font-display text-xs text-fg-muted">
          임원진 화이트리스트에 등록된 이메일만 접근 가능합니다.
        </p>
      </div>
    </main>
  )
}

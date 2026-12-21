import type { Metadata } from 'next'
import Image from 'next/image'
import veryMark from '@/public/brand/very-mark.png'
import teamPhoto from '@/public/photos/vol43-team.jpg'
import { SignInButton } from './signin-button'

export const metadata: Metadata = {
  title: '학회원 로그인',
  robots: 'noindex',
}

export default async function MembersLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.15fr_1fr]">
      <div className="relative hidden lg:block">
        <Image
          src={teamPhoto}
          alt=""
          fill
          priority
          placeholder="blur"
          sizes="55vw"
          className="object-cover"
        />
      </div>
      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <Image src={veryMark} alt="VERY" priority className="h-7 w-auto" />
          <h1 className="font-display text-fg-primary mt-7 text-3xl font-bold tracking-tight">
            학회원 포털
          </h1>
          {error === 'not_member' && (
            <div className="mt-4">
              <p className="ui-label text-red-400">학회원 명단에 없는 계정입니다.</p>
              {/* 여기서 막힌 사람의 다음 걸음이 등록 신청이다. 절대 URL을 쓴다.
                members 호스트에서 상대경로 /join은 미들웨어가 포털 경로로
                리라이트해 마케팅의 신청 폼에 닿지 못한다. */}
              <p className="font-display text-fg-subtle mt-2 text-xs leading-relaxed">
                44기 신규 학회원이라면{' '}
                <a href="https://yonseivery.com/join" className="text-fg-primary underline">
                  등록 신청
                </a>
                을 먼저 해주세요. 방금 신청하셨다면 운영진 승인을 기다려주세요.
              </p>
            </div>
          )}
          {error === 'oauth_failed' && (
            <p className="ui-label mt-4 text-red-400">로그인에 실패했습니다. 다시 시도해주세요.</p>
          )}
          <div className="mt-8">
            <SignInButton />
          </div>
          <p className="font-display text-fg-muted mt-6 text-xs leading-relaxed">
            학회원 명단에 등록된 이메일로만 접근할 수 있습니다. 등록 이메일이 기억나지 않으면
            임원진에게 문의해주세요.
          </p>
        </div>
      </div>
    </main>
  )
}

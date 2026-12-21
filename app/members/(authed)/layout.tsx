import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getPortalIdentity } from '@/lib/portal/auth'
import { getOpenMockInvestRound } from '@/lib/portal/queries'
import { PortalNav } from '@/components/portal/portal-nav'

export const metadata: Metadata = {
  title: '학회원 포털',
  robots: 'noindex',
}

/**
 * 포털 공통 셸. 미들웨어가 1차 게이트지만 레이아웃에서도 재확인한다
 * (리라이트 우회 등 엣지 대비). 임원진(exec)에게만 관리 메뉴 노출.
 */
export default async function MembersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [identity, investRound] = await Promise.all([
    getPortalIdentity(),
    getOpenMockInvestRound(),
  ])
  if (!identity) redirect('/members/login')

  return (
    <div className="app-shell min-h-dvh bg-bg-base">
      <PortalNav
        isExec={identity.role === 'exec'}
        email={identity.email}
        showInvest={investRound !== null}
      />
      <main className="px-4 pb-20 pt-22 md:ml-60 md:px-12 md:py-12">
        <div className="max-w-5xl">{children}</div>
      </main>
    </div>
  )
}

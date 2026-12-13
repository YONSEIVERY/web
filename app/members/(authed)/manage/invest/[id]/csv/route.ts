import { NextResponse } from 'next/server'
import { requireExec } from '@/lib/portal/auth'
import { getMockInvestBallots, getMockInvestRound } from '@/lib/portal/queries'
import { CHIP_WON, tallyRound } from '@/lib/portal/mock-invest'

export const dynamic = 'force-dynamic'

/**
 * 결과 CSV (임원진). 이유 한 건이 한 행이고, 팀별로 걸러 각 팀에 보낸다.
 * 투표자 이름·이메일은 싣지 않는다. 경로에 확장자를 붙이지 않은 것은
 * 미들웨어 matcher가 확장자 경로를 건너뛰기 때문이다(포털 게이트를 한 겹 더 태운다).
 */

const HEADERS = ['순위', '팀', '모금액(원)', '받은 칩', '구분', '칩', '이유']

function csvCell(value: string) {
  // 수식 주입 방어: 엑셀은 =, +, -, @ 로 시작하는 셀을 수식으로 해석한다.
  const guarded = /^[=+\-@]/.test(value) ? `'${value}` : value
  if (/[",\r\n]/.test(guarded)) {
    return `"${guarded.replace(/"/g, '""')}"`
  }
  return guarded
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireExec()
  } catch {
    return new NextResponse('unauthorized', { status: 401 })
  }
  const { id } = await params
  const round = await getMockInvestRound(id)
  if (!round) return new NextResponse('not found', { status: 404 })
  const rows = tallyRound(round.teams, await getMockInvestBallots(id))

  const lines: string[][] = []
  rows.forEach((r, i) => {
    const head = [String(i + 1), r.team, String(r.chips * CHIP_WON), String(r.chips)]
    for (const x of r.investReasons) lines.push([...head, '투자', String(x.chips), x.reason])
    for (const reason of r.passReasons) lines.push([...head, '미투자', '0', reason])
    if (r.investReasons.length + r.passReasons.length === 0) lines.push([...head, '', '', ''])
  })
  const body = [HEADERS, ...lines].map((l) => l.map(csvCell).join(',')).join('\n')
  // 엑셀 한글 호환을 위해 UTF-8 BOM
  return new NextResponse('\uFEFF' + body, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="mock-invest-${round.id.slice(0, 8)}.csv"`,
    },
  })
}

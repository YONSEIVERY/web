import { NextResponse } from 'next/server'
import { requireExec } from '@/lib/portal/auth'
import { signDownload } from '@/lib/portal/file-upload'
import { getSubmissionsForSession } from '@/lib/portal/queries'

export const dynamic = 'force-dynamic'

/**
 * 진행 화면(/1223)이 발표 덱을 띄울 때 부른다. 최근 제출부터 돌려준다.
 * 비공개 자료의 서명 URL을 내주므로 임원진만 쓴다. 미들웨어가 /members/manage를
 * 먼저 막고 여기서 DB로 다시 확인한다.
 */
export async function GET(request: Request) {
  try {
    await requireExec()
  } catch {
    return NextResponse.json({ error: 'unauthorized' }, { status: 403 })
  }
  const session = new URL(request.url).searchParams.get('session') ?? ''
  if (!/^[0-9a-f-]{36}$/.test(session))
    return NextResponse.json({ error: 'bad session' }, { status: 400 })
  const rows = await getSubmissionsForSession(session)
  const files = await Promise.all(
    rows.map(async (r) => ({ name: r.file_name, url: await signDownload(r.file_path, r.file_name) })),
  )
  return NextResponse.json(files, { headers: { 'Cache-Control': 'no-store' } })
}

'use server'
import { revalidatePath } from 'next/cache'
import { supabaseService } from '@/lib/supabase/service'
import { getPortalIdentityVerified, requireExec } from '@/lib/portal/auth'
import { getMockInvestRound } from '@/lib/portal/queries'
import { parseTeams, validateBallot, type BallotInput } from '@/lib/portal/mock-invest'
import type { DeleteState } from '@/app/admin/actions/delete-state'

/**
 * 모의 투자 라운드 액션 (0038).
 *
 * 라운드 관리는 임원진(exec)만, 투표는 포털 로그인한 학회원과 임원진 모두다.
 * 화면 검증과 별개로 여기서 validateBallot을 다시 돌리고, DB CHECK가 한 번
 * 더 막는다. 투표자는 로그인 이메일에서 가져오므로 폼으로 남의 표를 고칠 수 없다.
 */

export type RoundFormState = { ok: boolean; error: string | null }

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

function revalidateInvest() {
  // 레이아웃의 모의 투자 메뉴가 열림 여부를 따라가야 하므로 포털 전체를 무효화한다.
  revalidatePath('/members', 'layout')
}

async function isExec(): Promise<boolean> {
  try {
    await requireExec()
    return true
  } catch {
    return false
  }
}

export async function createMockInvestRound(
  _prev: RoundFormState,
  formData: FormData,
): Promise<RoundFormState> {
  if (!(await isExec())) return { ok: false, error: '권한이 없습니다.' }
  const title = String(formData.get('title') ?? '').trim()
  if (!title || title.length > 100) return { ok: false, error: '제목을 1~100자로 적어주세요.' }
  const teams = parseTeams(String(formData.get('teams') ?? ''))
  if (!teams.ok) return { ok: false, error: teams.error }

  const { error } = await supabaseService
    .from('mock_invest_rounds')
    .insert({ title, teams: teams.value })
  if (error) {
    console.error('[createMockInvestRound] insert failed', error)
    return { ok: false, error: '저장에 실패했습니다. 다시 시도해주세요.' }
  }
  revalidateInvest()
  return { ok: true, error: null }
}

/** 열기·닫기. 열 때는 다른 라운드를 먼저 닫는다(열린 라운드는 하나, 0038 인덱스). */
export async function setMockInvestRoundOpen(formData: FormData) {
  await requireExec()
  const id = String(formData.get('id') ?? '')
  const open = formData.get('open') === 'true'
  if (!UUID_RE.test(id)) throw new Error('잘못된 요청입니다.')

  if (open) {
    const { error: closeErr } = await supabaseService
      .from('mock_invest_rounds')
      .update({ is_open: false })
      .eq('is_open', true)
      .neq('id', id)
    if (closeErr) {
      console.error('[setMockInvestRoundOpen] close others failed', closeErr)
      throw new Error('라운드를 열지 못했습니다.')
    }
  }
  const { error } = await supabaseService
    .from('mock_invest_rounds')
    .update({ is_open: open })
    .eq('id', id)
  if (error) {
    console.error('[setMockInvestRoundOpen] update failed', error)
    throw new Error('라운드 상태를 바꾸지 못했습니다.')
  }
  revalidateInvest()
}

export async function deleteMockInvestRound(
  _prev: DeleteState,
  formData: FormData,
): Promise<DeleteState> {
  const id = String(formData.get('id') ?? '')
  if (!UUID_RE.test(id)) return { ok: false, error: '잘못된 요청입니다.' }
  if (!(await isExec())) return { ok: false, error: '권한이 없습니다.' }
  const { error } = await supabaseService.from('mock_invest_rounds').delete().eq('id', id)
  if (error) {
    console.error('[deleteMockInvestRound] delete failed', error)
    return { ok: false, error: '삭제에 실패했습니다.' }
  }
  revalidateInvest()
  return { ok: true, error: null }
}

export async function submitMockInvestBallot(
  roundId: string,
  input: BallotInput,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const identity = await getPortalIdentityVerified()
  if (!identity) return { ok: false, error: '다시 로그인해주세요.' }
  if (!UUID_RE.test(String(roundId))) return { ok: false, error: '잘못된 요청입니다.' }

  const round = await getMockInvestRound(roundId)
  if (!round) return { ok: false, error: '라운드를 찾을 수 없습니다.' }
  if (!round.is_open) return { ok: false, error: '라운드가 닫혀 더는 고칠 수 없습니다.' }

  const checked = validateBallot(round.teams, input)
  if (!checked.ok) return { ok: false, error: checked.error }
  const b = checked.value

  const { error } = await supabaseService.from('mock_invest_ballots').upsert(
    {
      round_id: round.id,
      voter_email: identity.email.toLowerCase(),
      own_team: b.ownTeam,
      picks: b.picks,
      pass_team: b.passTeam,
      pass_reason: b.passReason,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'round_id,voter_email' },
  )
  if (error) {
    console.error('[submitMockInvestBallot] upsert failed', error)
    return { ok: false, error: '저장에 실패했습니다. 다시 시도해주세요.' }
  }
  return { ok: true }
}

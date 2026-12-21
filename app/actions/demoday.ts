'use server'
import { headers } from 'next/headers'
import { supabaseService } from '@/lib/supabase/service'
import { checkRateLimit } from '@/lib/server/rate-limit'
import {
  sendDemodayApplicantConfirmation,
  sendDemodayAttendeeNotification,
} from '@/lib/email/notifications'
import {
  getCurrentDemoday,
  isRegisterOpen,
  isRegisterPastDeadline,
} from '@/lib/demoday/queries'
import type { DemodayFormState } from './demoday-state'

/**
 * 데모데이 참관 신청. 현재(`is_current=true`) + 모집 중(`register_open`)
 * 회차로 자동 라우팅된다. 신청자는 사후 자신의 입력을 다시 볼 수 없고,
 * 어드민(service_role)만 명단을 조회한다. PII RLS는 SELECT 전면 차단.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^[0-9+\-\s()]{7,20}$/

async function clientKey() {
  const h = await headers()
  return (
    h.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    h.get('x-real-ip') ??
    'unknown'
  )
}

function fail(message: string, field: string): DemodayFormState {
  return { status: 'error', message, field }
}

/** 선택 문항의 yes/no. 고르지 않았으면 null로 남겨 불참과 구분한다. */
function yesNo(formData: FormData, name: string): boolean | null {
  const v = formData.get(name)
  return v === 'yes' ? true : v === 'no' ? false : null
}

function pickArray(formData: FormData, name: string, allowed: Set<string>) {
  return formData
    .getAll(name)
    .map((v) => String(v).trim())
    .filter((v) => v.length > 0 && allowed.has(v))
}

export async function submitDemodayAttendee(
  _prev: DemodayFormState,
  formData: FormData,
): Promise<DemodayFormState> {
  // honeypot - bot이 채우면 조용히 통과시키지 않고 success 시늉
  const hp = String(formData.get('website_hp') ?? '').trim()
  if (hp) return { status: 'success' }

  const current = await getCurrentDemoday()
  if (!current) {
    return { status: 'error', message: '진행 중인 데모데이가 없습니다.' }
  }
  if (!isRegisterOpen(current)) {
    return {
      status: 'error',
      message: isRegisterPastDeadline(current)
        ? '참관 신청이 마감되었습니다.'
        : '지금은 신청을 받고 있지 않습니다. 인스타그램으로 일정을 확인해주세요.',
    }
  }

  const name = String(formData.get('name') ?? '').trim()
  const affiliation = String(formData.get('affiliation') ?? '').trim()
  const phone = String(formData.get('phone') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim()
  const isVeryAlumniRaw = String(formData.get('is_very_alumni') ?? '').trim()
  const veryCohortRaw = String(formData.get('very_cohort') ?? '').trim()
  const privacyConsent = formData.get('privacy_consent') === 'on'

  if (!name || name.length > 80)
    return fail('이름을 확인해주세요.', 'name')
  if (!affiliation || affiliation.length > 120)
    return fail('소속을 확인해주세요.', 'affiliation')
  if (!PHONE_RE.test(phone))
    return fail('연락처 형식을 확인해주세요.', 'phone')
  if (!EMAIL_RE.test(email))
    return fail('이메일 형식을 확인해주세요.', 'email')
  if (isVeryAlumniRaw !== 'yes' && isVeryAlumniRaw !== 'no')
    return fail('VERY 동문 여부를 선택해주세요.', 'is_very_alumni')
  const isVeryAlumni = isVeryAlumniRaw === 'yes'

  let veryCohort: number | null = null
  if (isVeryAlumni) {
    veryCohort = Number(veryCohortRaw)
    if (!Number.isInteger(veryCohort) || veryCohort < 1 || veryCohort > 100)
      return fail('기수를 1~100 사이로 입력해주세요.', 'very_cohort')
  }

  const attendAfterparty = yesNo(formData, 'attend_afterparty')
  const attendNetworking = yesNo(formData, 'attend_networking')
  const photoConsent = formData.get('photo_consent') === 'on'
  const newsConsent = formData.get('news_consent') === 'on'
  const oneLiner = String(formData.get('one_liner') ?? '').trim() || null
  if (oneLiner && oneLiner.length > 20)
    return fail('한 줄 소개는 20자 이내로 적어주세요.', 'one_liner')
  const inquiry = String(formData.get('inquiry') ?? '').trim() || null
  if (inquiry && inquiry.length > 500)
    return fail('문의 사항은 500자 이내로 적어주세요.', 'inquiry')

  const allowedPurposes = new Set(current.form_choices.purposes)
  const allowedRoles = new Set(current.form_choices.roles)
  const allowedSources = new Set(current.form_choices.sources)

  // role은 text 한 칸이라 여러 개를 쉼표로 이어 저장한다. 명단·엑셀·메일이 그대로 읽는다.
  // ponytail: 역할별 집계가 필요해지면 text[]로 옮긴다.
  const role = pickArray(formData, 'role', allowedRoles).join(', ')
  if (!role) return fail('역할을 최소 1개 선택해주세요.', 'role')

  const purposes = pickArray(formData, 'purposes', allowedPurposes)
  if (purposes.length === 0)
    return fail('참가 목적을 최소 1개 선택해주세요.', 'purposes')

  const referralSources = pickArray(formData, 'referral_sources', allowedSources)

  if (!privacyConsent)
    return { status: 'error', message: '개인정보 수집·이용에 동의해주세요.' }

  const rl = checkRateLimit(`demoday:${await clientKey()}`, {
    limit: 5,
    windowMs: 60 * 60 * 1000,
  })
  if (!rl.ok)
    return {
      status: 'error',
      message: `잠시 후 다시 시도해주세요. (${rl.retryAfterSec}초)`,
    }

  const attendeeId = crypto.randomUUID()
  const row = {
    id: attendeeId,
    event_id: current.id,
    name,
    affiliation,
    phone,
    email,
    is_very_alumni: isVeryAlumni,
    very_cohort: veryCohort,
    attend_afterparty: attendAfterparty,
    purposes,
    role,
    referral_sources: referralSources,
    privacy_consent: true,
    one_liner: oneLiner,
    attend_networking: attendNetworking,
    photo_consent: photoConsent,
    inquiry,
  }
  let { error } = await supabaseService.from('demoday_attendees').insert({
    ...row,
    news_consent: newsConsent,
  })
  // 0040이 아직 적용되지 않은 DB. 새 칸 때문에 신청 자체를 잃지 않도록
  // 기존 칸만으로 다시 저장한다. 동의 여부는 알림 메일에 실린다.
  if (error?.code === 'PGRST204') {
    ;({ error } = await supabaseService.from('demoday_attendees').insert(row))
  }
  if (error) {
    console.error('submitDemodayAttendee insert failed', error)
    return { status: 'error', message: '저장에 실패했습니다.' }
  }

  const notify = sendDemodayAttendeeNotification({
    eventId: current.id,
    attendeeId,
    volume: current.volume,
    semester: current.semester,
    name,
    affiliation,
    email,
    phone,
    isVeryAlumni,
    veryCohort,
    attendAfterparty,
    purposes,
    role,
    referralSources,
    oneLiner,
    attendNetworking,
    photoConsent,
    newsConsent,
    inquiry,
  })
  await Promise.all([notify, sendDemodayApplicantConfirmation({ to: email, event: current })])

  return { status: 'success' }
}

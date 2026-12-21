'use client'
import { useState } from 'react'
import { submitMemberSignup } from '@/app/actions/member-signup'
import {
  MEMBER_SIGNUP_INITIAL_STATE,
  type MemberSignupState,
} from '@/app/actions/member-signup-state'
import {
  Field,
  FormError,
  FormSection,
  SubmitButton,
  SuccessPanel,
} from '@/components/forms/fields'
import { PrivacyConsent } from '@/components/forms/privacy-consent'

/**
 * 학회원 자율 등록 폼 (/join).
 *
 * `<form action={serverAction}>` 대신 onSubmit에서 서버 액션을 직접 부른다.
 * React 19는 form action으로 제출하면 액션 실행 직전에 폼을 자동 초기화한다
 * (react-dom의 startHostTransition이 requestFormReset을 호출). 그러면
 * "이미 신청하셨습니다" 같은 안내 한 번에 일곱 칸이 전부 날아간다.
 * 이 폼은 실패해도 입력이 남아 있어야 해서 초기화 경로를 타지 않는다.
 * 리크루팅 폼(recruit-application-form.tsx)이 같은 이유로 같은 구조다.
 *
 * 허니팟은 두지 않는다. 알럼나이 폼에서 브라우저 autofill이 숨은 칸을
 * 채워 정상 제출이 조용히 버려진 사례가 있었다. 여기서 같은 일이 나면
 * 본인은 신청했다고 믿는데 명단에 없어 OT 당일 포털에 못 들어간다.
 * 스팸 억제는 서버 액션의 이중 rate limit이 맡는다.
 */

const CONSENT_TEXT =
  '학회원 포털 계정 등록과 학회 운영을 위해 이름, 이메일, 연락처, 생년월일과 학번·단과대·전공을 수집·이용하는 것에 동의합니다. 정보는 학회원 자격이 유지되는 동안 보유하며, 본인이 삭제를 요청하면 파기합니다. 동의를 거부할 권리가 있으며, 거부 시 등록 신청이 불가합니다.'

export function MemberSignupForm({ cohort }: { cohort: number }) {
  const [pending, setPending] = useState(false)
  const [result, setResult] = useState<MemberSignupState>(MEMBER_SIGNUP_INITIAL_STATE)
  const [localError, setLocalError] = useState<string | null>(null)

  if (result.status === 'success')
    // 접수된 주소를 그대로 보여준다. 이 주소가 곧 로그인 계정이라
    // "오타를 확인하라"는 안내만으로는 확인할 대상이 없다.
    return (
      <SuccessPanel title="등록 신청이 접수되었습니다.">
        <p
          translate="no"
          className="bg-surface-2 text-fg-primary mb-3 rounded-xl px-4 py-3 break-all"
        >
          {result.email}
        </p>
        위 주소로 접수되었습니다. 운영진 승인 후 이 주소의 구글 계정으로 포털에 로그인하실 수
        있습니다. 주소가 잘못 적혔다면 운영진에게 알려주셔야 합니다.
      </SuccessPanel>
    )

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (pending) return
    const form = e.currentTarget
    // 이전 안내·오류를 먼저 지운다. 남아 있으면 새 결과와 겹쳐 보인다.
    setLocalError(null)
    setResult(MEMBER_SIGNUP_INITIAL_STATE)

    const value = (name: string) =>
      (form.elements.namedItem(name) as HTMLInputElement | null)?.value.trim() ?? ''
    // 오타 방지가 이 폼의 핵심이라 왕복 전에 먼저 잡아준다. 서버도 같은
    // 검증을 다시 한다.
    if (value('email').toLowerCase() !== value('email_confirm').toLowerCase()) {
      setLocalError('두 이메일이 서로 다릅니다. 다시 확인해주세요.')
      return
    }

    setPending(true)
    try {
      setResult(await submitMemberSignup(new FormData(form)))
    } catch (err) {
      console.error('member signup submit failed', err)
      setResult({
        status: 'error',
        message: '신청에 실패했습니다. 잠시 후 다시 시도해주세요.',
      })
    } finally {
      setPending(false)
    }
  }

  const errorMessage = localError ?? (result.status === 'error' ? result.message : null)

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 gap-6">
      {/* 기수는 사용자가 고르지 않는다. 서버가 site_config에서 읽은 값을
          그대로 보여주고, 서버 액션도 hidden 값을 믿지 않고 다시 읽는다. */}
      <input type="hidden" name="cohort" value={cohort} />

      <FormSection title="신청자 정보">
        <p className="font-display text-fg-subtle text-sm">
          신청 기수:{' '}
          <span className="text-fg-primary" translate="no">
            {cohort}기
          </span>
        </p>
        <Field name="name" label="이름" required maxLength={80} />
        <Field
          name="email"
          label="이메일"
          required
          type="email"
          maxLength={254}
          autoComplete="email"
          hint="지메일 또는 연세메일(@yonsei.ac.kr)을 입력해주세요. 포털은 구글 계정으로만 로그인할 수 있어 네이버·다음 주소는 사용할 수 없습니다."
        />
        <Field
          name="email_confirm"
          label="이메일 확인"
          required
          type="email"
          maxLength={254}
          autoComplete="off"
          hint="오타를 막기 위해 한 번 더 입력해주세요."
        />
        <Field
          name="phone"
          label="연락처"
          placeholder="010-0000-0000"
          required
          type="tel"
          autoComplete="tel"
          pattern="[0-9+\-\s()]{7,20}"
          title="숫자와 하이픈(-)으로 입력해주세요"
        />
        <Field name="birth" label="생년월일" required type="date" autoComplete="bday" />
      </FormSection>

      <FormSection title="학적 정보">
        <Field name="student_id" label="학번" required maxLength={20} />
        <Field name="college" label="단과대" required maxLength={60} />
        <Field name="major" label="전공" required maxLength={60} />
      </FormSection>

      <div className="px-1 pt-2">
        <PrivacyConsent text={CONSENT_TEXT} />
      </div>

      {result.status === 'notice' && (
        <p
          aria-live="polite"
          className="bg-surface-2 font-display text-fg-subtle rounded-xl px-4 py-3 text-sm leading-relaxed"
        >
          {result.message}
        </p>
      )}
      <FormError>{errorMessage}</FormError>

      <SubmitButton pending={pending} pendingLabel="신청 중…">
        등록 신청하기
      </SubmitButton>
    </form>
  )
}

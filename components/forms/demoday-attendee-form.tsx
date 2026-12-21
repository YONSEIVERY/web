'use client'
import { useEffect, useRef, useState } from 'react'
import { submitDemodayAttendee } from '@/app/actions/demoday'
import { DEMODAY_INITIAL_STATE, type DemodayFormState } from '@/app/actions/demoday-state'
import {
  CheckRow,
  ChoiceGroup,
  Field,
  FormError,
  FormSection,
  SubmitButton,
  SuccessPanel,
  TextareaField,
  useServerForm,
} from '@/components/forms/fields'
import { PrivacyConsent } from '@/components/forms/privacy-consent'

type Props = {
  purposes: string[]
  roles: string[]
  sources: string[]
  afterpartyEnabled: boolean
  /** 접수 완료 화면에 다시 적어 줄 행사 일시. */
  dateLine: string | null
}

const toOptions = (values: string[]) => values.map((v) => ({ value: v, label: v }))

export function DemodayAttendeeForm({
  purposes,
  roles,
  sources,
  afterpartyEnabled,
  dateLine,
}: Props) {
  const { state, error, pending, onSubmit } = useServerForm<DemodayFormState>(
    submitDemodayAttendee,
    DEMODAY_INITIAL_STATE,
  )
  const [isAlumni, setIsAlumni] = useState('')
  const formRef = useRef<HTMLFormElement>(null)

  // 폼이 길어 오류 문구만 아래에 띄우면 어느 칸인지 찾아 올라가야 한다.
  // 서버가 짚은 칸으로 바로 보낸다.
  const errorField = state.status === 'error' ? state.field : undefined
  useEffect(() => {
    if (!errorField) return
    const input = formRef.current?.querySelector<HTMLInputElement>(`[name="${errorField}"]`)
    input?.focus({ preventScroll: true })
    input?.closest('label, fieldset')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }, [errorField, state])
  const errorOf = (name: string) => (errorField === name ? (error ?? undefined) : undefined)

  if (state.status === 'success')
    return (
      <SuccessPanel title="참관 신청을 접수했습니다.">
        적어주신 주소로 접수 확인 메일을 보내드립니다. 몇 분 안에 오지 않으면 스팸함을
        확인해주세요.
        {dateLine && (
          <span className="mt-1 block font-semibold text-fg-primary">
            {dateLine}에 뵙겠습니다.
          </span>
        )}
      </SuccessPanel>
    )

  return (
    <form ref={formRef} onSubmit={onSubmit} className="grid min-w-0 grid-cols-1 gap-5">
      {/* honeypot · 실제 사용자에게는 보이지 않음 */}
      <input
        type="text"
        name="website_hp"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden
      />

      <FormSection title="신청자 정보">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Field
            name="name"
            label="이름"
            required
            maxLength={80}
            autoComplete="name"
            error={errorOf('name')}
          />
          <Field
            name="affiliation"
            label="소속 및 직함"
            required
            maxLength={120}
            placeholder="연세대학교 / 학부생"
            hint="명찰에 표기합니다."
            error={errorOf('affiliation')}
          />
          <Field
            name="phone"
            label="연락처"
            required
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="010-0000-0000"
            error={errorOf('phone')}
          />
          <Field
            name="email"
            label="이메일"
            required
            type="email"
            autoComplete="email"
            hint="행사 안내를 받을 주소입니다."
            error={errorOf('email')}
          />
        </div>
        <Field
          name="one_liner"
          label="한 줄 소개"
          optional
          maxLength={20}
          placeholder="시니어 산책 앱을 만드는 중"
          hint="20자 이내. 명찰에 함께 적습니다."
        />
        {roles.length > 0 && (
          <ChoiceGroup
            name="role"
            label="현재 역할"
            hint="여러 개 고를 수 있습니다."
            options={toOptions(roles)}
            multiple
            required
            error={errorOf('role')}
          />
        )}
        <ChoiceGroup
          name="is_very_alumni"
          label="VERY 출신이신가요?"
          options={[
            { value: 'yes', label: '네, 동문입니다' },
            { value: 'no', label: '아닙니다' },
          ]}
          required
          value={isAlumni}
          onChange={setIsAlumni}
          error={errorOf('is_very_alumni')}
        />
        {isAlumni === 'yes' && (
          <div className="grid gap-6 rounded-xl bg-white/[0.03] p-4 sm:p-5">
            <Field
              name="very_cohort"
              label="기수"
              type="number"
              inputMode="numeric"
              min={1}
              max={100}
              placeholder="42"
              required
              className="max-w-40"
              error={errorOf('very_cohort')}
            />
            {afterpartyEnabled && (
              <ChoiceGroup
                name="attend_afterparty"
                label="행사 후 뒤풀이"
                optional
                options={[
                  { value: 'yes', label: '참석' },
                  { value: 'no', label: '불참' },
                ]}
              />
            )}
          </div>
        )}
      </FormSection>

      <FormSection title="참관 안내">
        {purposes.length > 0 && (
          <ChoiceGroup
            name="purposes"
            label="참가 목적"
            hint="여러 개 고를 수 있습니다."
            options={toOptions(purposes)}
            multiple
            required
            error={errorOf('purposes')}
          />
        )}
        <ChoiceGroup
          name="attend_networking"
          label="네트워킹 참여"
          optional
          hint="IR 피칭이 끝난 후 부스와 함께 진행합니다."
          options={[
            { value: 'yes', label: '참여' },
            { value: 'no', label: '불참' },
          ]}
        />
        {sources.length > 0 && (
          <ChoiceGroup
            name="referral_sources"
            label="알게 된 경로"
            hint="여러 개 고를 수 있습니다."
            optional
            options={toOptions(sources)}
            multiple
          />
        )}
        <TextareaField name="inquiry" label="문의 사항" optional rows={3} maxLength={500} />
      </FormSection>

      <div className="grid gap-5 px-1 pt-2">
        <PrivacyConsent text="행사 참관 운영을 위해 이름, 소속, 연락처, 이메일과 신청 내용을 수집·이용하는 것에 동의합니다. 명단은 행사 종료 후 1년이 지나면 파기됩니다. 동의를 거부할 권리가 있으며, 거부 시 참관 신청이 불가합니다." />
        <CheckRow name="photo_consent">
          행사 중 촬영한 사진과 영상을 VERY의 기록과 홍보(웹사이트, SNS)에 사용하는 것에 동의합니다.
          선택 항목이며, 동의하지 않아도 참관할 수 있습니다.
        </CheckRow>
        <CheckRow name="news_consent">
          다음 데모데이와 VERY 행사 소식을 이메일과 문자로 받는 것에 동의합니다. 선택 항목이며, 언제든
          학회 메일로 철회할 수 있습니다.
        </CheckRow>
      </div>

      <FormError>{error}</FormError>
      <SubmitButton pending={pending}>참관 신청 보내기</SubmitButton>
    </form>
  )
}

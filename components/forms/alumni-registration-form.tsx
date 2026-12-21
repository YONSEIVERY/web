'use client'
import { useState } from 'react'
import { submitAlumniRegistration } from '@/app/actions/alumni'
import { ALUMNI_INITIAL_STATE, type AlumniFormState } from '@/app/actions/alumni-state'
import {
  CheckRow,
  Field,
  FileField,
  FormError,
  FormSection,
  SelectField,
  SubmitButton,
  SuccessPanel,
  TextareaField,
  useServerForm,
} from '@/components/forms/fields'
import { PrivacyConsent } from '@/components/forms/privacy-consent'

export function AlumniRegistrationForm() {
  const { state, error, pending, onSubmit } = useServerForm<AlumniFormState>(
    submitAlumniRegistration,
    ALUMNI_INITIAL_STATE,
  )
  const [hasCompany, setHasCompany] = useState(false)

  if (state.status === 'success')
    return (
      <SuccessPanel title="등록 신청을 접수했습니다.">
        회장단 검토 후 메일로 회신드립니다.
      </SuccessPanel>
    )

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 gap-6">
      <FormSection title="알럼나이 정보">
        <Field name="name" label="이름" required maxLength={80} />
        <Field name="cohort" label="기수" type="number" min={1} max={100} required />
        <Field
          name="email"
          label="이메일"
          hint="회신에만 쓰고 공개하지 않습니다."
          type="email"
          required
        />
        <Field name="job_title" label="현재 활동/소속" required maxLength={120} />
        <TextareaField name="bio" label="한 줄 소개" hint="200자 이내" required maxLength={200} />
        <Field name="linkedin_url" label="LinkedIn URL" optional type="url" />
      </FormSection>

      <CheckRow
        name="has_company"
        checked={hasCompany}
        onChange={(e) => setHasCompany(e.target.checked)}
      >
        본인이 창업한 회사를 함께 등록하기
      </CheckRow>

      {hasCompany && (
        <FormSection title="회사 정보">
          <Field name="company_name" label="회사명" required maxLength={120} />
          <FileField
            name="company_logo"
            label="로고"
            hint="2MB 이하 PNG, JPEG, SVG"
            accept="image/png,image/jpeg,image/svg+xml"
            required
          />
          <TextareaField
            name="company_one_liner"
            label="회사 한 줄 설명"
            required
            maxLength={200}
          />
          <SelectField
            name="company_stage"
            label="단계"
            options={[
              { value: '', label: '선택' },
              { value: 'idea', label: 'Idea' },
              { value: 'seed', label: 'Seed' },
              { value: 'seriesA', label: 'Series A' },
              { value: 'seriesB', label: 'Series B' },
              { value: 'growth', label: 'Growth' },
              { value: 'exit', label: 'Exit' },
            ]}
          />
          <Field name="company_website" label="회사 웹사이트" optional type="url" />
        </FormSection>
      )}

      <PrivacyConsent text="동문 네트워크 운영과 프로필 게시를 위해 위 정보의 수집·이용에 동의합니다. 등록 정보는 본인이 삭제를 요청할 때까지 보유합니다. 동의를 거부할 권리가 있으며, 거부 시 등록 신청이 불가합니다." />

      <FormError>{error}</FormError>
      <SubmitButton pending={pending}>등록 신청 보내기</SubmitButton>
    </form>
  )
}

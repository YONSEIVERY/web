'use client'
import { submitPartnerApplication } from '@/app/actions/partners'
import { PARTNER_INITIAL_STATE, type PartnerFormState } from '@/app/actions/partners-state'
import {
  ChoiceGroup,
  Field,
  FileField,
  FormError,
  SubmitButton,
  SuccessPanel,
  TextareaField,
  useServerForm,
} from '@/components/forms/fields'
import { PrivacyConsent } from '@/components/forms/privacy-consent'

export function PartnerApplicationForm() {
  const { state, error, pending, onSubmit } = useServerForm<PartnerFormState>(
    submitPartnerApplication,
    PARTNER_INITIAL_STATE,
  )

  if (state.status === 'success')
    return (
      <SuccessPanel title="신청서를 받았습니다.">
        검토 후 신청자 이메일로 회신드립니다. 학기 일정에 따라 회신까지 며칠 걸릴 수 있습니다.
      </SuccessPanel>
    )

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 gap-6">
      <input
        type="text"
        name="website_hp"
        tabIndex={-1}
        autoComplete="off"
        className="absolute -left-[9999px]"
        aria-hidden
      />

      <Field name="name" label="회사명" required maxLength={120} />
      <ChoiceGroup
        required
        name="category"
        label="카테고리"
        options={[
          { value: 'CORPORATE', label: '기업' },
          { value: 'CAPITAL', label: '캐피털' },
          { value: 'ACADEMIC', label: '학계' },
        ]}
      />
      <Field name="one_liner" label="한 줄 설명" required maxLength={200} />
      <FileField
        name="logo"
        label="회사 로고"
        hint="선택 항목입니다. 2MB 이하 PNG, JPEG, SVG"
        accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml"
      />
      <Field name="applicant_name" label="신청자 이름" required maxLength={80} />
      <Field name="applicant_email" label="신청자 이메일" type="email" required />
      <TextareaField name="applicant_note" label="추가 메모" optional maxLength={2000} />

      <PrivacyConsent text="파트너십 검토와 연락을 위해 신청자 이름과 이메일을 수집·이용하는 것에 동의합니다. 자료는 목적 달성 후 1년이 지나면 파기됩니다. 동의를 거부할 권리가 있으며, 거부 시 신청이 불가합니다." />

      <FormError>{error}</FormError>
      <SubmitButton pending={pending}>신청서 보내기</SubmitButton>
    </form>
  )
}

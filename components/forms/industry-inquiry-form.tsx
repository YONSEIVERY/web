'use client'
import { submitIndustryInquiry } from '@/app/actions/inquiries'
import { INITIAL_STATE, type InquiryFormState } from '@/app/actions/inquiries-state'
import {
  ChoiceGroup,
  Field,
  FormError,
  SubmitButton,
  SuccessPanel,
  TextareaField,
  useServerForm,
} from '@/components/forms/fields'
import { PrivacyConsent } from '@/components/forms/privacy-consent'

export function IndustryInquiryForm() {
  const { state, error, pending, onSubmit } = useServerForm<InquiryFormState>(
    submitIndustryInquiry,
    INITIAL_STATE,
  )

  if (state.status === 'success')
    return <SuccessPanel title="산학협력 문의를 접수했습니다.">회장단이 회신드립니다.</SuccessPanel>

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 gap-6">
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="absolute -left-[9999px]"
        aria-hidden
      />

      <Field name="company" label="회사명" required />
      <Field name="name" label="담당자 이름" required />
      <Field name="email" label="이메일" type="email" required />
      <ChoiceGroup
        required
        name="subject"
        label="문의 분류"
        options={[
          { value: '멘토링', label: '멘토링' },
          { value: '세션 진행', label: '세션 진행' },
          { value: '공동 프로젝트', label: '공동 프로젝트' },
          { value: '기타', label: '기타' },
        ]}
      />
      <TextareaField
        rows={6}
        name="message"
        label="상세 메시지"
        required
        minLength={10}
        maxLength={2000}
      />

      <PrivacyConsent text="문의 응대를 위해 회사명, 담당자 이름, 이메일과 문의 내용을 수집·이용하는 것에 동의합니다. 자료는 목적 달성 후 1년이 지나면 파기됩니다. 동의를 거부할 권리가 있으며, 거부 시 문의 접수가 불가합니다." />

      <FormError>{error}</FormError>
      <SubmitButton pending={pending}>문의 보내기</SubmitButton>
    </form>
  )
}

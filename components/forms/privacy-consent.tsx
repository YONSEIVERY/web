import { CheckRow } from '@/components/forms/fields'

/**
 * 개인정보 수집·이용 동의 블록. PII를 받는 모든 공개 폼에 넣는다.
 * 문구는 /privacy 방침의 해당 수집 창구 항목과 일치해야 한다
 * (목적, 항목, 보유기간, 거부권·불이익). 서버 액션도 `privacy_consent`를
 * 필수로 검증할 것.
 */
export function PrivacyConsent({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-2">
      <CheckRow name="privacy_consent" required>
        {text}
      </CheckRow>
      <a
        href="/privacy"
        target="_blank"
        rel="noopener noreferrer"
        className="ui-meta text-fg-muted hover:text-fg-primary ml-8 w-fit underline underline-offset-4 transition-colors"
      >
        개인정보처리방침 보기
      </a>
    </div>
  )
}

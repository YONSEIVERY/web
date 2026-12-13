'use client'
import { useActionState, useEffect, useRef } from 'react'
import {
  createMockInvestRound,
  type RoundFormState,
} from '@/app/members/actions/mock-invest'
import { PortalSubmitButton } from '@/components/portal/submit-button'

const INPUT_CLASS =
  'w-full border border-border bg-bg-base px-4 py-3 font-display text-base text-fg-primary placeholder:text-fg-muted focus:border-fg-primary focus:outline-none md:text-sm'

const INITIAL: RoundFormState = { ok: false, error: null }

/** 라운드 만들기. 팀 목록 오타 같은 실패를 화면에 남기려고 상태로 받는다. */
export function MockInvestRoundForm() {
  const [state, formAction] = useActionState(createMockInvestRound, INITIAL)
  const formRef = useRef<HTMLFormElement>(null)
  useEffect(() => {
    if (state.ok) formRef.current?.reset()
  }, [state])

  return (
    <form
      ref={formRef}
      action={formAction}
      className="mt-8 grid max-w-2xl grid-cols-1 gap-4 border border-border p-6"
    >
      <input
        type="text"
        name="title"
        required
        maxLength={100}
        placeholder="라운드 제목 (예: 12/23 연말 세션 모의 투자)"
        className={INPUT_CLASS}
      />
      <textarea
        name="teams"
        required
        rows={9}
        placeholder={'팀 이름을 한 줄에 하나씩\n예:\n임장메이트\nTICKER'}
        className={INPUT_CLASS}
      />
      <div className="flex flex-wrap items-center justify-between gap-4">
        {state.error ? (
          <p role="alert" className="text-sm text-red-400">
            {state.error}
          </p>
        ) : (
          <p className="font-display text-xs text-fg-muted">
            만든 라운드는 닫힌 상태로 시작합니다.
          </p>
        )}
        <PortalSubmitButton
          label="라운드 만들기"
          pendingLabel="만드는 중…"
          className="border border-fg-primary px-5 py-2 font-mono text-[10px] uppercase tracking-[0.32em] text-fg-primary transition-colors hover:bg-fg-primary hover:text-bg-base"
        />
      </div>
    </form>
  )
}

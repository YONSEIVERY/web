'use client'
import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { createDemodayEvent } from '@/app/admin/actions/demoday'
import {
  DEMODAY_ACTION_INITIAL,
  type DemodayActionState,
} from '@/app/admin/actions/demoday-state'

export function CreateDemodayForm() {
  const [state, action] = useActionState<DemodayActionState, FormData>(
    createDemodayEvent,
    DEMODAY_ACTION_INITIAL,
  )
  return (
    <form action={action} className="mt-4 flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-1">
        <span className="ui-meta text-fg-muted">
          회차
        </span>
        <input
          type="number"
          name="volume"
          min={1}
          max={100}
          required
          className="field field-sm w-24"
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="ui-meta text-fg-muted">
          학기
        </span>
        <select
          name="semester"
          required
          defaultValue="1학기"
          className="field field-sm"
        >
          <option value="1학기">1학기</option>
          <option value="2학기">2학기</option>
        </select>
      </label>
      <CreateSubmit />
      {state.status === 'error' && (
        <span className="text-xs text-red-400">{state.message}</span>
      )}
    </form>
  )
}

function CreateSubmit() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn btn-sm btn-secondary"
    >
      {pending ? '생성 중…' : '회차 생성'}
    </button>
  )
}

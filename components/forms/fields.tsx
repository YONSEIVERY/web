'use client'
import { useEffect, useRef, useState, useTransition } from 'react'
import { cn } from '@/lib/utils/cn'

/**
 * 공개 신청 폼의 공용 부품. 폼 여섯 개가 같은 Field·Fieldset·버튼·접수
 * 화면을 각자 복사해 갖고 있던 것을 모았다. 모양은 globals.css의 공용
 * 클래스(field, btn, tick, card)가 정하고 여기는 구조와 접근성만 맡는다.
 */

/**
 * 서버 액션으로 보내되 실패해도 입력이 그대로 있는 폼.
 *
 * React 19는 <form action>으로 제출하면 결과와 무관하게 폼을 비운다. 그러면
 * "연락처 형식을 확인해주세요" 한 번에 적은 내용이 전부 날아간다. onSubmit에서
 * 액션을 직접 불러 그 초기화 경로를 타지 않는다.
 */
export function useServerForm<S extends { status: string }>(
  submit: (prev: S, formData: FormData) => Promise<S>,
  initial: S,
) {
  const [state, setState] = useState<S>(initial)
  const [failed, setFailed] = useState(false)
  const [pending, startTransition] = useTransition()

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (pending) return
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      setFailed(false)
      try {
        setState(await submit(initial, formData))
      } catch (err) {
        // 네트워크 단절이나 서버 예외. 서버가 만든 오류 문구가 없다.
        console.error('form submit failed', err)
        setFailed(true)
      }
    })
  }

  const error = failed
    ? '전송에 실패했습니다. 잠시 후 다시 시도해주세요.'
    : state.status === 'error' && 'message' in state
      ? String(state.message)
      : null

  return { state, error, pending, onSubmit }
}

export function FormSection({
  title,
  hint,
  children,
}: {
  title: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <fieldset className="card min-w-0 p-5 sm:p-7">
      {/* legend를 float로 띄우면 테두리 위에 걸치는 브라우저 기본 배치가
          풀려 카드 안쪽 제목으로 앉는다. */}
      <legend className="font-display text-fg-primary float-left w-full text-lg font-bold tracking-tight">
        {title}
      </legend>
      {hint && (
        <p className="font-display text-fg-muted clear-both pt-1 text-sm leading-relaxed">{hint}</p>
      )}
      <div className="clear-both grid grid-cols-1 gap-6 pt-6">{children}</div>
    </fieldset>
  )
}

function Label({
  children,
  required,
  optional,
}: {
  children: React.ReactNode
  required?: boolean
  optional?: boolean
}) {
  return (
    <span className="ui-label text-fg-primary">
      {children}
      {required && (
        <span aria-hidden className="text-accent-text ml-1">
          *
        </span>
      )}
      {optional && <span className="text-fg-muted ml-1.5 font-normal">선택</span>}
    </span>
  )
}

function Hint({ children }: { children: React.ReactNode }) {
  return <span className="ui-meta text-fg-muted leading-relaxed">{children}</span>
}

export function FieldError({ children }: { children?: React.ReactNode }) {
  if (!children) return null
  return <span className="ui-meta text-red-400">{children}</span>
}

type FieldProps = {
  name: string
  label: string
  hint?: string
  optional?: boolean
  error?: string
} & Omit<React.ComponentProps<'input'>, 'name'>

export function Field({ label, hint, optional, error, className, ...input }: FieldProps) {
  return (
    <label className={cn('flex min-w-0 flex-col gap-2', className)}>
      <Label required={input.required} optional={optional}>
        {label}
      </Label>
      <input
        type="text"
        {...input}
        aria-invalid={error ? true : undefined}
        className="field w-full"
      />
      {hint && <Hint>{hint}</Hint>}
      <FieldError>{error}</FieldError>
    </label>
  )
}

export function TextareaField({
  label,
  hint,
  optional,
  ...textarea
}: {
  name: string
  label: string
  hint?: string
  optional?: boolean
} & Omit<React.ComponentProps<'textarea'>, 'name'>) {
  return (
    <label className="flex min-w-0 flex-col gap-2">
      <Label required={textarea.required} optional={optional}>
        {label}
      </Label>
      <textarea rows={4} {...textarea} className="field w-full resize-y" />
      {hint && <Hint>{hint}</Hint>}
    </label>
  )
}

export function SelectField({
  label,
  options,
  ...select
}: {
  name: string
  label: string
  options: { value: string; label: string }[]
} & Omit<React.ComponentProps<'select'>, 'name'>) {
  return (
    <label className="flex min-w-0 flex-col gap-2">
      <Label required={select.required}>{label}</Label>
      <select {...select} className="field w-full">
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export function FileField({
  name,
  label,
  hint,
  accept,
  required,
}: {
  name: string
  label: string
  hint?: string
  accept: string
  required?: boolean
}) {
  // 네이티브 파일 입력은 한번 고르면 스스로 비울 수 없다. 잘못 고른 파일
  // (용량 초과 등)을 빼려면 새로고침해야 했던 문제라, 제거 버튼을 단다.
  const inputRef = useRef<HTMLInputElement>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const clear = () => {
    if (inputRef.current) inputRef.current.value = ''
    setSelected(null)
  }
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label className="flex min-w-0 flex-col gap-2">
        <Label required={required}>{label}</Label>
        <input
          ref={inputRef}
          type="file"
          name={name}
          accept={accept}
          required={required}
          onChange={(e) => setSelected(e.target.files?.[0]?.name ?? null)}
          className="field file-pick w-full"
        />
      </label>
      {(hint || selected) && (
        <div className="flex items-baseline justify-between gap-4">
          <Hint>{hint}</Hint>
          {selected && (
            <button
              type="button"
              onClick={clear}
              className="ui-meta text-fg-muted hover:text-fg-primary shrink-0 underline underline-offset-4 transition-colors"
            >
              파일 제거
            </button>
          )}
        </div>
      )}
    </div>
  )
}

type Option = { value: string; label: string }

/**
 * 고르는 문항. 네이티브 radio·checkbox를 감싼 칩이라 키보드 이동과 필수
 * 검증이 그대로 살아 있다. 고른 칩은 :has(:checked)로 색이 바뀐다.
 */
export function ChoiceGroup({
  name,
  label,
  hint,
  options,
  multiple,
  required,
  optional,
  value,
  onChange,
  error,
}: {
  name: string
  label: string
  hint?: string
  options: Option[]
  /** 여러 개 고르기. 필수라도 HTML로 강제할 수 없어 서버 액션이 검증한다. */
  multiple?: boolean
  required?: boolean
  optional?: boolean
  value?: string
  onChange?: (next: string) => void
  error?: string
}) {
  return (
    <fieldset className="min-w-0" data-field={name}>
      <legend className="mb-3">
        <Label required={required} optional={optional}>
          {label}
        </Label>
        {hint && (
          <span className="mt-0.5 block">
            <Hint>{hint}</Hint>
          </span>
        )}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <label
            key={opt.value}
            className="border-border-strong font-display text-fg-subtle hover:text-fg-primary has-checked:border-accent-text has-checked:bg-accent/30 has-checked:text-fg-primary has-focus-visible:outline-fg-primary flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border bg-white/[0.03] py-2 pr-4.5 pl-3 text-[0.9375rem] transition-colors hover:border-white/30 has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
          >
            <input
              type={multiple ? 'checkbox' : 'radio'}
              name={name}
              value={opt.value}
              required={!multiple && required}
              checked={value === undefined ? undefined : value === opt.value}
              onChange={onChange ? (e) => onChange(e.target.value) : undefined}
              className="tick focus-visible:outline-none"
            />
            {opt.label}
          </label>
        ))}
      </div>
      <div className="mt-2 empty:hidden">
        <FieldError>{error}</FieldError>
      </div>
    </fieldset>
  )
}

/** 동의·확인 한 줄. 문구가 길어 칩이 아니라 체크박스와 문단으로 둔다. */
export function CheckRow({
  children,
  className,
  ...input
}: { children: React.ReactNode } & React.ComponentProps<'input'>) {
  return (
    <label
      className={cn(
        'font-display text-fg-subtle flex cursor-pointer items-start gap-3 text-sm leading-relaxed',
        className,
      )}
    >
      <input type="checkbox" {...input} className="tick mt-0.5" />
      <span>{children}</span>
    </label>
  )
}

export function FormError({ children }: { children?: React.ReactNode }) {
  return (
    <div aria-live="polite" className="empty:hidden">
      {children && (
        <p className="font-display rounded-xl bg-red-500/10 px-4 py-3 text-sm leading-relaxed text-red-300">
          {children}
        </p>
      )}
    </div>
  )
}

export function SubmitButton({
  children,
  pendingLabel = '보내는 중…',
  pending,
}: {
  children: React.ReactNode
  pendingLabel?: string
  pending: boolean
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn btn-primary w-full sm:w-fit sm:min-w-52"
    >
      {pending ? pendingLabel : children}
    </button>
  )
}

/** 접수 완료 화면. 폼 자리에 그대로 들어가므로 보이는 위치로 옮겨 준다. */
export function SuccessPanel({ title, children }: { title: string; children?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    ref.current?.focus({ preventScroll: true })
  }, [])
  return (
    <div ref={ref} tabIndex={-1} role="status" className="card h-fit p-7 outline-none sm:p-10">
      <span className="badge badge-accent">접수 완료</span>
      <p className="font-display text-fg-primary mt-5 text-xl leading-snug font-bold tracking-tight md:text-2xl">
        {title}
      </p>
      {children && (
        <div className="font-display text-fg-subtle mt-3 text-[0.9375rem] leading-[1.75]">
          {children}
        </div>
      )}
    </div>
  )
}

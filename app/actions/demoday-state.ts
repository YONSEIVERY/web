export type DemodayFormState =
  | { status: 'idle' }
  | { status: 'success' }
  /** field는 문제가 된 입력의 name. 폼이 그 칸으로 화면을 옮긴다. */
  | { status: 'error'; message: string; field?: string }

export const DEMODAY_INITIAL_STATE: DemodayFormState = { status: 'idle' }

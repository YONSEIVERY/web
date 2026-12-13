import 'server-only'
import { supabaseService } from '@/lib/supabase/service'

/**
 * 포털 데이터 조회. 세 테이블 모두 RLS deny-all이므로 service_role로만
 * 읽는다. 호출 전 인가는 미들웨어 + lib/portal/auth.ts가 담당.
 */

/**
 * 세션 종류. 배열 순서가 곧 목록 정렬 순서이자 포털 홈의 탭 순서다.
 *
 * 43기까지는 비정규 세션을 종류별로 한 건에 몰아 담아 regular/special 둘로
 * 충분했다. 44기부터 인사이트를 주차별로 쪼개 쌓기 때문에 special 하나에
 * 인사이트 여러 건과 스터디, 컨벤션이 뒤섞인다. 종류를 여기서 갈라 홈에서
 * 탭으로 나눈다. special은 아이디어톤처럼 한 번만 열리는 나머지 자리다.
 */
export const SESSION_KINDS = [
  'regular',
  'insight',
  'study',
  'convention',
  'special',
] as const
export type SessionKind = (typeof SESSION_KINDS)[number]
export const SESSION_KIND_LABELS: Record<SessionKind, string> = {
  regular: '정규 세션',
  insight: '인사이트 세션',
  study: '스터디 세션',
  convention: '컨벤션 세션',
  special: '비정규 세션',
}

/**
 * 기록을 누구 이름으로 받는가. 비정규 세션 세 종류를 이 한 축으로 담는다.
 *   individual 인사이트(소감문), 컨벤션(외부 행사 참여)
 *   team       조 단위로만 받는 회차
 *   both       스터디. 조 제출과 개인 제출을 따로 받는다
 */
export const POST_SCOPES = ['individual', 'team', 'both'] as const
export type PostScope = (typeof POST_SCOPES)[number]
export const POST_SCOPE_LABELS: Record<PostScope, string> = {
  individual: '개인만',
  team: '조만',
  both: '조와 개인 둘 다',
}

/** 기록 한 건이 누구 몫인지. 'both' 세션에서 두 값이 섞인다. */
export type PostAuthorScope = 'individual' | 'team'

export type ClubSession = {
  id: string
  cohort: number
  kind: SessionKind
  week: number | null
  title: string
  speaker: string | null
  event_date: string | null
  location: string | null
  location_note: string | null
  content_md: string
  is_published: boolean
  allow_posts: boolean
  post_attachments: boolean
  post_due: string | null
  post_note: string | null
  post_scope: PostScope
  post_quota: number
  post_teams: string[]
  allow_submissions: boolean
  submission_due: string | null
  submission_note: string | null
  submissions_visible: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

/** text[] 컬럼을 안전하게 옮긴다. 널이나 예상 밖 값이면 빈 배열. */
function toStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((v): v is string => typeof v === 'string')
    : []
}

function toSession(row: Record<string, unknown>): ClubSession {
  return {
    id: String(row.id),
    cohort: Number(row.cohort),
    kind: SESSION_KINDS.includes(row.kind as SessionKind)
      ? (row.kind as SessionKind)
      : 'regular',
    week: row.week == null ? null : Number(row.week),
    title: String(row.title),
    speaker: (row.speaker as string | null) ?? null,
    event_date: (row.event_date as string | null) ?? null,
    location: (row.location as string | null) ?? null,
    location_note: (row.location_note as string | null) ?? null,
    content_md: String(row.content_md ?? ''),
    is_published: Boolean(row.is_published),
    allow_posts: Boolean(row.allow_posts),
    // 0036 이전 행에는 컬럼이 없다. 없으면 기존 동작(첨부 허용)으로 본다.
    post_attachments: Boolean(row.post_attachments ?? true),
    post_due: (row.post_due as string | null) ?? null,
    post_note: (row.post_note as string | null) ?? null,
    post_scope: POST_SCOPES.includes(row.post_scope as PostScope)
      ? (row.post_scope as PostScope)
      : 'individual',
    post_quota: Number(row.post_quota ?? 1),
    post_teams: toStringArray(row.post_teams),
    allow_submissions: Boolean(row.allow_submissions),
    submission_due: (row.submission_due as string | null) ?? null,
    submission_note: (row.submission_note as string | null) ?? null,
    submissions_visible: Boolean(row.submissions_visible),
    sort_order: Number(row.sort_order ?? 100),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  }
}

export async function getSessions(opts: {
  cohort: number
  publishedOnly: boolean
}): Promise<ClubSession[]> {
  let q = supabaseService
    .from('club_sessions')
    .select('*')
    .eq('cohort', opts.cohort)
    .order('sort_order', { ascending: true })
    .order('week', { ascending: true, nullsFirst: false })
  if (opts.publishedOnly) q = q.eq('is_published', true)
  const { data } = await q
  if (!data) return []
  // kind는 DB에서 정렬하지 않는다. 알파벳순으로 세우면 convention이 맨 앞에
  // 오고 정규 세션이 가운데로 밀린다. SESSION_KINDS 순서가 정본이며,
  // Array.sort가 안정 정렬이라 같은 종류 안에서는 위 sort_order와 week
  // 순서가 그대로 남는다. 한 기수 세션은 많아야 서른 건이라 비용은 없다.
  return (data as Record<string, unknown>[])
    .map(toSession)
    .sort((a, b) => kindRank(a.kind) - kindRank(b.kind))
}

/** 알 수 없는 종류는 뒤로 보낸다. 목록에서 사라지는 것보다 낫다. */
function kindRank(kind: SessionKind): number {
  const i = SESSION_KINDS.indexOf(kind)
  return i === -1 ? SESSION_KINDS.length : i
}

export async function getSessionById(id: string): Promise<ClubSession | null> {
  const { data } = await supabaseService
    .from('club_sessions')
    .select('*')
    .eq('id', id)
    .maybeSingle()
  if (!data) return null
  return toSession(data as Record<string, unknown>)
}

export type Notice = {
  id: string
  cohort: number
  title: string
  content_md: string
  pinned: boolean
  created_at: string
  updated_at: string
}

function toNotice(row: Record<string, unknown>): Notice {
  return {
    id: String(row.id),
    cohort: Number(row.cohort),
    title: String(row.title),
    content_md: String(row.content_md ?? ''),
    pinned: Boolean(row.pinned),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  }
}

export async function getNotices(cohort: number): Promise<Notice[]> {
  const { data } = await supabaseService
    .from('notices')
    .select('*')
    .eq('cohort', cohort)
    .order('pinned', { ascending: false })
    .order('created_at', { ascending: false })
  if (!data) return []
  return (data as Record<string, unknown>[]).map(toNotice)
}

export const ATTENDANCE_STATUSES = [
  'present',
  'late',
  'absent',
  'early_leave',
  'excused',
] as const
export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number]
export const ATTENDANCE_STATUS_LABELS: Record<AttendanceStatus, string> = {
  present: '출석',
  late: '지각',
  absent: '결석',
  early_leave: '조퇴',
  excused: '인정',
}

export type AttendanceRow = {
  id: string
  session_id: string
  member_id: string
  status: AttendanceStatus
  assignment_missing: boolean
  note: string | null
}

function toAttendance(row: Record<string, unknown>): AttendanceRow {
  const status = ATTENDANCE_STATUSES.includes(row.status as AttendanceStatus)
    ? (row.status as AttendanceStatus)
    : 'present'
  return {
    id: String(row.id),
    session_id: String(row.session_id),
    member_id: String(row.member_id),
    status,
    assignment_missing: Boolean(row.assignment_missing),
    note: (row.note as string | null) ?? null,
  }
}

export async function getAttendanceForSession(
  sessionId: string,
): Promise<AttendanceRow[]> {
  const { data } = await supabaseService
    .from('attendance')
    .select('*')
    .eq('session_id', sessionId)
  if (!data) return []
  return (data as Record<string, unknown>[]).map(toAttendance)
}

export async function getAttendanceForMember(
  memberId: string,
): Promise<AttendanceRow[]> {
  const { data } = await supabaseService
    .from('attendance')
    .select('*')
    .eq('member_id', memberId)
  if (!data) return []
  return (data as Record<string, unknown>[]).map(toAttendance)
}

export type SessionPost = {
  id: string
  session_id: string
  member_id: string | null
  author_email: string
  author_name: string
  content_md: string
  image_paths: string[]
  scope: PostAuthorScope
  team_label: string | null
  file_paths: string[]
  file_names: string[]
  created_at: string
}

function toPost(row: Record<string, unknown>): SessionPost {
  return {
    id: String(row.id),
    session_id: String(row.session_id),
    member_id: row.member_id == null ? null : String(row.member_id),
    author_email: String(row.author_email),
    author_name: String(row.author_name),
    content_md: String(row.content_md ?? ''),
    image_paths: toStringArray(row.image_paths),
    scope: row.scope === 'team' ? 'team' : 'individual',
    team_label: (row.team_label as string | null) ?? null,
    file_paths: toStringArray(row.file_paths),
    file_names: toStringArray(row.file_names),
    created_at: String(row.created_at),
  }
}

export async function getPostsForSession(
  sessionId: string,
): Promise<SessionPost[]> {
  const { data } = await supabaseService
    .from('session_posts')
    .select('*')
    .eq('session_id', sessionId)
    .order('created_at', { ascending: false })
  if (!data) return []
  return (data as Record<string, unknown>[]).map(toPost)
}

/** 임원진이 세션 안내글에 붙인 자료 한 건. */
export type SessionMaterial = {
  id: string
  session_id: string
  file_path: string
  file_name: string
  file_size: number
  label: string | null
  sort_order: number
  uploaded_by: string
  created_at: string
}

function toMaterial(row: Record<string, unknown>): SessionMaterial {
  return {
    id: String(row.id),
    session_id: String(row.session_id),
    file_path: String(row.file_path),
    file_name: String(row.file_name),
    file_size: Number(row.file_size ?? 0),
    label: (row.label as string | null) ?? null,
    sort_order: Number(row.sort_order ?? 100),
    uploaded_by: String(row.uploaded_by ?? ''),
    created_at: String(row.created_at),
  }
}

export async function getMaterialsForSession(
  sessionId: string,
): Promise<SessionMaterial[]> {
  const { data } = await supabaseService
    .from('session_materials')
    .select('*')
    .eq('session_id', sessionId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  if (!data) return []
  return (data as Record<string, unknown>[]).map(toMaterial)
}

/** 학회원이 세션에 제출한 발표자료 한 건. */
export type SessionSubmission = {
  id: string
  session_id: string
  member_id: string | null
  submitter_email: string
  submitter_name: string
  team_label: string | null
  title: string | null
  note: string | null
  file_path: string
  file_name: string
  file_size: number
  created_at: string
}

function toSubmission(row: Record<string, unknown>): SessionSubmission {
  return {
    id: String(row.id),
    session_id: String(row.session_id),
    member_id: row.member_id == null ? null : String(row.member_id),
    submitter_email: String(row.submitter_email),
    submitter_name: String(row.submitter_name),
    team_label: (row.team_label as string | null) ?? null,
    title: (row.title as string | null) ?? null,
    note: (row.note as string | null) ?? null,
    file_path: String(row.file_path),
    file_name: String(row.file_name),
    file_size: Number(row.file_size ?? 0),
    created_at: String(row.created_at),
  }
}

export async function getSubmissionsForSession(
  sessionId: string,
): Promise<SessionSubmission[]> {
  const { data } = await supabaseService
    .from('session_submissions')
    .select('*')
    .eq('session_id', sessionId)
    .order('created_at', { ascending: false })
  if (!data) return []
  return (data as Record<string, unknown>[]).map(toSubmission)
}

export type SubmissionFeedback = {
  id: string
  submission_id: string
  author_name: string
  body: string
  created_at: string
}

/**
 * 제출물별 학회장단 피드백 (0037). 키는 submission_id.
 *
 * 조회 실패는 빈 결과로 떨어뜨린다. 마이그레이션보다 코드가 먼저 나가도
 * 세션 화면이 통째로 깨지지 않고 피드백만 비어 보인다.
 */
export async function getFeedbackForSubmissions(
  submissionIds: string[],
): Promise<Map<string, SubmissionFeedback[]>> {
  const bySubmission = new Map<string, SubmissionFeedback[]>()
  if (submissionIds.length === 0) return bySubmission
  const { data, error } = await supabaseService
    .from('submission_feedback')
    .select('id, submission_id, author_name, body, created_at')
    .in('submission_id', submissionIds)
    .order('created_at', { ascending: true })
  if (error) {
    console.error('[getFeedbackForSubmissions] query failed', error)
    return bySubmission
  }
  for (const r of (data ?? []) as Record<string, unknown>[]) {
    const item: SubmissionFeedback = {
      id: String(r.id),
      submission_id: String(r.submission_id),
      author_name: String(r.author_name ?? ''),
      body: String(r.body ?? ''),
      created_at: String(r.created_at),
    }
    const list = bySubmission.get(item.submission_id)
    if (list) list.push(item)
    else bySubmission.set(item.submission_id, [item])
  }
  return bySubmission
}

export type RosterMember = {
  id: string
  name: string
  role_tier: string
}

/** 출결 체크 대상 명단 (해당 기수 전원, 정렬은 임원 우선 → 이름순) */
export async function getRoster(cohort: number): Promise<RosterMember[]> {
  const { data } = await supabaseService
    .from('cohort_members')
    .select('id, name, role_tier, sort_order')
    .eq('cohort', cohort)
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true })
  if (!data) return []
  return (data as Record<string, unknown>[]).map((row) => ({
    id: String(row.id),
    name: String(row.name),
    role_tier: String(row.role_tier ?? 'member'),
  }))
}

/**
 * 회칙의 결석 환산: 결석 1 = 결석 1, 지각 2회 = 결석 1, 과제 미제출 3회 = 결석 1.
 * 3회 이상이면 제명 대상. (조퇴/인정은 환산에 포함하지 않는다.)
 */
export function summarizeAttendance(rows: AttendanceRow[]) {
  const counts = {
    present: 0,
    late: 0,
    absent: 0,
    early_leave: 0,
    excused: 0,
    assignment_missing: 0,
  }
  for (const r of rows) {
    counts[r.status] += 1
    if (r.assignment_missing) counts.assignment_missing += 1
  }
  const convertedAbsences =
    counts.absent +
    Math.floor(counts.late / 2) +
    Math.floor(counts.assignment_missing / 3)
  return { ...counts, convertedAbsences }
}

/**
 * 자기소개 디렉토리. cohort_members의 공개 성격 필드만 고른다
 * (email·phone·student_id·birth는 절대 select하지 않는다).
 */
/** 구조화 자기소개의 한 항목 (0030 strengths·likes jsonb 원소). */
export type IntroItem = { title: string; body: string }

/** jsonb를 신뢰하지 않는다. 형태가 틀린 원소는 버리고 3개로 자른다. */
export function parseIntroItems(v: unknown): IntroItem[] {
  if (!Array.isArray(v)) return []
  return v
    .map((it) => {
      const r = (it ?? {}) as Record<string, unknown>
      return {
        title: String(r.title ?? '').trim(),
        body: String(r.body ?? '').trim(),
      }
    })
    .filter((it) => it.title || it.body)
    .slice(0, 3)
}

export type DirectoryMember = {
  id: string
  name: string
  role_tier: string
  role_label: string | null
  college: string | null
  major: string | null
  photo_url: string | null
  /** 본인이 소개에 올린 대표사진 경로 (비공개 버킷). 카드에서 우선 사용. */
  intro_photo_path: string | null
  hasIntro: boolean
  excerpt: string | null
}

/** 마크다운 첫 문장을 카드용 발췌로. 기호를 벗기고 60자에서 끊는다. */
function introExcerpt(bodyMd: string): string | null {
  const line = bodyMd
    .split('\n')
    .map((l) => l.replace(/^[#>\-*\s]+/, '').trim())
    .find((l) => l.length > 0)
  if (!line) return null
  return line.length > 60 ? `${line.slice(0, 60)}…` : line
}

export async function getDirectory(cohort: number): Promise<DirectoryMember[]> {
  // member_intros는 임베디드 조회로 같은 요청에 실어 온다(FK: member_id -> id).
  // 왕복 2회가 1회로 접힌다. PostgREST가 일대일을 감지하지 못하면 배열로
  // 내려오므로 아래에서 양쪽 형태를 다 받는다.
  const { data: members } = await supabaseService
    .from('cohort_members')
    .select(
      'id, name, role_tier, role_label, college, major, photo_url, sort_order, member_intros(body_md, strengths, likes, tmi, photo_path)',
    )
    .eq('cohort', cohort)
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true })
  if (!members || members.length === 0) return []

  return (members as Record<string, unknown>[]).map((m) => {
    const intro = m.member_intros
    const introRow = (Array.isArray(intro) ? intro[0] : intro) as
      | Record<string, unknown>
      | null
      | undefined
    const body = String(introRow?.body_md ?? '')
    const strengths = parseIntroItems(introRow?.strengths)
    const likes = parseIntroItems(introRow?.likes)
    const tmi = String(introRow?.tmi ?? '').trim()
    // 카드 발췌는 구조화 항목 우선: 잘하는 것 제목 나열 → 좋아하는 것 제목
    // 나열 → TMI 첫 문장 → 옛 마크다운 첫 문장.
    const titles = (strengths.length > 0 ? strengths : likes)
      .map((it) => it.title)
      .filter(Boolean)
    const structuredExcerpt =
      titles.length > 0
        ? titles.join(' · ')
        : tmi
          ? introExcerpt(tmi)
          : null
    return {
      id: String(m.id),
      name: String(m.name),
      role_tier: String(m.role_tier ?? 'member'),
      role_label: (m.role_label as string | null) ?? null,
      college: (m.college as string | null) ?? null,
      major: (m.major as string | null) ?? null,
      photo_url: (m.photo_url as string | null) ?? null,
      intro_photo_path: (introRow?.photo_path as string | null) ?? null,
      hasIntro:
        strengths.length > 0 ||
        likes.length > 0 ||
        tmi.length > 0 ||
        body.trim().length > 0,
      excerpt: structuredExcerpt ?? introExcerpt(body),
    }
  })
}

export type MemberProfile = {
  id: string
  cohort: number
  name: string
  role_tier: string
  role_label: string | null
  college: string | null
  major: string | null
  photo_url: string | null
  intro_md: string
  intro_updated_at: string | null
  mbti: string | null
  /** 구조화 소개의 대표사진 (portal-photos 비공개 버킷 경로). */
  intro_photo_path: string | null
  strengths: IntroItem[]
  likes: IntroItem[]
  tmi: string
  portfolio: string
}

export async function getMemberProfile(
  id: string,
): Promise<MemberProfile | null> {
  // 두 조회는 서로 의존하지 않는다. 순차로 기다릴 이유가 없다.
  const [{ data: m }, { data: intro }] = await Promise.all([
    supabaseService
      .from('cohort_members')
      .select('id, cohort, name, role_tier, role_label, college, major, photo_url')
      .eq('id', id)
      .maybeSingle(),
    supabaseService
      .from('member_intros')
      .select(
        'body_md, updated_at, mbti, photo_path, strengths, likes, tmi, portfolio',
      )
      .eq('member_id', id)
      .maybeSingle(),
  ])
  if (!m) return null
  const row = m as Record<string, unknown>
  const introRow = intro as Record<string, unknown> | null
  return {
    id: String(row.id),
    cohort: Number(row.cohort),
    name: String(row.name),
    role_tier: String(row.role_tier ?? 'member'),
    role_label: (row.role_label as string | null) ?? null,
    college: (row.college as string | null) ?? null,
    major: (row.major as string | null) ?? null,
    photo_url: (row.photo_url as string | null) ?? null,
    intro_md: String(introRow?.body_md ?? ''),
    intro_updated_at: (introRow?.updated_at as string | null) ?? null,
    mbti: (introRow?.mbti as string | null) ?? null,
    intro_photo_path: (introRow?.photo_path as string | null) ?? null,
    strengths: parseIntroItems(introRow?.strengths),
    likes: parseIntroItems(introRow?.likes),
    tmi: String(introRow?.tmi ?? '').trim(),
    portfolio: String(introRow?.portfolio ?? '').trim(),
  }
}

/** 자기소개 댓글 (0031). 소개 페이지 주인 기준 시간순. */
export type IntroComment = {
  id: string
  author_member_id: string | null
  author_email: string
  author_name: string
  body: string
  created_at: string
}

export async function getIntroComments(
  memberId: string,
): Promise<IntroComment[]> {
  // 학회원끼리 남기는 한마디라 페이지당 수십 건이 상한이다. 200이면
  // 정상 운영을 넉넉히 덮고, 넘친다는 것 자체가 이상 신호다.
  const { data, error } = await supabaseService
    .from('intro_comments')
    .select('id, author_member_id, author_email, author_name, body, created_at')
    .eq('member_id', memberId)
    .order('created_at', { ascending: true })
    .limit(200)
  if (error) {
    console.error('[getIntroComments] query failed', error)
    return []
  }
  return ((data ?? []) as Record<string, unknown>[]).map((r) => ({
    id: String(r.id),
    author_member_id: (r.author_member_id as string | null) ?? null,
    author_email: String(r.author_email ?? ''),
    author_name: String(r.author_name ?? ''),
    body: String(r.body ?? ''),
    created_at: String(r.created_at),
  }))
}

export type MockInvestRound = {
  id: string
  title: string
  teams: string[]
  is_open: boolean
  created_at: string
}

function toRound(r: Record<string, unknown>): MockInvestRound {
  return {
    id: String(r.id),
    title: String(r.title ?? ''),
    teams: toStringArray(r.teams),
    is_open: Boolean(r.is_open),
    created_at: String(r.created_at),
  }
}

const ROUND_COLUMNS = 'id, title, teams, is_open, created_at'

/**
 * 열린 모의 투자 라운드 (0038). 없거나 조회가 실패하면 null.
 * 레이아웃이 메뉴를 그릴 때마다 부르므로 실패를 던지지 않는다. 마이그레이션
 * 전에 코드가 먼저 나가도 포털은 그대로이고 모의 투자 메뉴만 숨는다.
 */
export async function getOpenMockInvestRound(): Promise<MockInvestRound | null> {
  const { data, error } = await supabaseService
    .from('mock_invest_rounds')
    .select(ROUND_COLUMNS)
    .eq('is_open', true)
    .limit(1)
    .maybeSingle()
  if (error) {
    console.error('[getOpenMockInvestRound] query failed', error)
    return null
  }
  return data ? toRound(data as Record<string, unknown>) : null
}

export async function getMockInvestRounds(): Promise<MockInvestRound[]> {
  const { data, error } = await supabaseService
    .from('mock_invest_rounds')
    .select(ROUND_COLUMNS)
    .order('created_at', { ascending: false })
  if (error) {
    console.error('[getMockInvestRounds] query failed', error)
    return []
  }
  return ((data ?? []) as Record<string, unknown>[]).map(toRound)
}

export async function getMockInvestRound(id: string): Promise<MockInvestRound | null> {
  const { data, error } = await supabaseService
    .from('mock_invest_rounds')
    .select(ROUND_COLUMNS)
    .eq('id', id)
    .maybeSingle()
  if (error) {
    console.error('[getMockInvestRound] query failed', error)
    return null
  }
  return data ? toRound(data as Record<string, unknown>) : null
}

export type MockInvestBallotRow = {
  ownTeam: string
  picks: { team: string; chips: number; reason: string }[]
  passTeam: string
  passReason: string
}

function toBallot(r: Record<string, unknown>): MockInvestBallotRow {
  const picks = Array.isArray(r.picks) ? (r.picks as Record<string, unknown>[]) : []
  return {
    ownTeam: String(r.own_team ?? ''),
    picks: picks.map((p) => ({
      team: String(p.team ?? ''),
      chips: Number(p.chips ?? 0),
      reason: String(p.reason ?? ''),
    })),
    passTeam: String(r.pass_team ?? ''),
    passReason: String(r.pass_reason ?? ''),
  }
}

const BALLOT_COLUMNS = 'own_team, picks, pass_team, pass_reason'

/**
 * 라운드의 전체 투표. 투표자 이메일은 고르지 않는다. 결과 화면과 CSV가
 * 이 함수만 쓰므로 팀에 보낼 자료에 이메일이 섞일 경로가 없다.
 * 32명 규모라 페이지네이션은 두지 않는다(PostgREST 기본 1000행).
 */
export async function getMockInvestBallots(roundId: string): Promise<MockInvestBallotRow[]> {
  const { data, error } = await supabaseService
    .from('mock_invest_ballots')
    .select(BALLOT_COLUMNS)
    .eq('round_id', roundId)
  if (error) {
    console.error('[getMockInvestBallots] query failed', error)
    return []
  }
  return ((data ?? []) as Record<string, unknown>[]).map(toBallot)
}

/** 본인 투표 한 건. 투자 화면이 이전 값을 채울 때 쓴다. */
export async function getMyMockInvestBallot(
  roundId: string,
  email: string,
): Promise<MockInvestBallotRow | null> {
  const { data, error } = await supabaseService
    .from('mock_invest_ballots')
    .select(BALLOT_COLUMNS)
    .eq('round_id', roundId)
    .eq('voter_email', email.toLowerCase())
    .maybeSingle()
  if (error) {
    console.error('[getMyMockInvestBallot] query failed', error)
    return null
  }
  return data ? toBallot(data as Record<string, unknown>) : null
}

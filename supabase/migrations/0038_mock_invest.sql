-- ============================================================
-- 0038: 모의 투자 라운드 (mock_invest_rounds, mock_invest_ballots)
--
-- 12/23 연말 세션 행사. 학회원이 칩 10개(1개 = 1,000만 원)를 창업팀에
-- 나눠 주고 운영진이 순위를 화면에 띄운다. 팀 테이블이 없어(0037과 같은
-- 사정) 팀 이름 목록은 라운드 행의 text[]에 둔다.
--
-- 투표는 라운드와 투표자 이메일 기준으로 한 건이다. 라운드가 열려 있는
-- 동안 같은 행을 upsert로 고친다. 투자한 팀과 이유는 picks jsonb 배열
-- [{team, chips, reason}] 한 칸에 둔다. 한 행이라 수정이 원자적이다.
--
-- 검증은 서버 액션(lib/portal/mock-invest.ts validateBallot)이 먼저 하고,
-- 아래 CHECK가 같은 규칙 중 행 하나로 판정할 수 있는 것을 다시 막는다:
-- 칩 합계 10, 팀당 1~5(chips 키 누락 포함 거절), 이유 필수, 자기 팀과 미투자
-- 이유 팀은 picks에 없음. own_team이 빈 문자열이면 소속 팀 없음이다.
-- 팀 이름이 라운드 목록에 있는지는 테이블을 건너야 해서 서버 액션만 본다.
--
-- 열린 라운드는 하나뿐이다(부분 유니크 인덱스).
-- 라운드를 지우면 투표도 cascade로 지워지고 0026 감사 트리거가 원본을 남긴다.
--
-- 보안 등급: 투표자 이메일 포함. 0031·0037과 같이 정책 0개
-- (= service_role 전용). 결과 화면과 CSV에는 이메일을 싣지 않는다.
--
-- 실행 순서: 이 SQL을 먼저 실행한 뒤 코드(PR)를 머지한다. 코드가 먼저
-- 나가도 포털은 깨지지 않고(조회 실패는 열린 라운드 없음) 모의 투자 화면만 빈다.
-- 의존: 0026의 public.log_row_delete()·public.block_truncate(), uuid_generate_v4().
-- 전체 멱등. 핸드북 규칙대로 한 문장을 한 줄로 쓴다.
-- ============================================================

create table if not exists public.mock_invest_rounds (id uuid primary key default uuid_generate_v4(), title text not null check (char_length(btrim(title)) between 1 and 100), teams text[] not null check (cardinality(teams) between 2 and 20), is_open boolean not null default false, created_at timestamptz not null default now());

create unique index if not exists mock_invest_rounds_one_open on public.mock_invest_rounds (is_open) where is_open;

create or replace function public.mock_invest_ballot_valid(picks jsonb, own_team text, pass_team text) returns boolean language sql immutable set search_path = '' as $$ select case when jsonb_typeof(picks) <> 'array' or pass_team = '' or own_team = pass_team then false else coalesce((select sum((e->>'chips')::int) = 10 and bool_and(coalesce((e->>'chips')::int between 1 and 5, false) and char_length(btrim(coalesce(e->>'reason', ''))) between 1 and 300 and e->>'team' is not null and e->>'team' not in (own_team, pass_team)) and count(distinct e->>'team') = count(*) from jsonb_array_elements(picks) e), false) end $$;

revoke all on function public.mock_invest_ballot_valid(jsonb, text, text) from public, anon, authenticated;
grant execute on function public.mock_invest_ballot_valid(jsonb, text, text) to service_role;

create table if not exists public.mock_invest_ballots (id uuid primary key default uuid_generate_v4(), round_id uuid not null references public.mock_invest_rounds(id) on delete cascade, voter_email text not null, own_team text not null, picks jsonb not null, pass_team text not null, pass_reason text not null check (char_length(btrim(pass_reason)) between 1 and 300), created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique (round_id, voter_email), constraint mock_invest_ballots_valid check (public.mock_invest_ballot_valid(picks, own_team, pass_team)));

-- RLS: 정책 0개 = anon·authenticated 전면 차단, 서버(service_role)만
alter table public.mock_invest_rounds enable row level security;
alter table public.mock_invest_ballots enable row level security;
revoke all on public.mock_invest_rounds from anon, authenticated;
revoke all on public.mock_invest_ballots from anon, authenticated;
grant select, insert, update, delete on public.mock_invest_rounds to service_role;
grant select, insert, update, delete on public.mock_invest_ballots to service_role;

-- 감사·TRUNCATE 차단 (0026의 설치 방식을 그대로 적용)
drop trigger if exists audit_delete on public.mock_invest_rounds;
create trigger audit_delete after delete on public.mock_invest_rounds for each row execute function public.log_row_delete();
drop trigger if exists no_truncate on public.mock_invest_rounds;
create trigger no_truncate before truncate on public.mock_invest_rounds for each statement execute function public.block_truncate();
drop trigger if exists audit_delete on public.mock_invest_ballots;
create trigger audit_delete after delete on public.mock_invest_ballots for each row execute function public.log_row_delete();
drop trigger if exists no_truncate on public.mock_invest_ballots;
create trigger no_truncate before truncate on public.mock_invest_ballots for each statement execute function public.block_truncate();

-- PostgREST가 새 테이블을 바로 읽게 스키마 캐시를 다시 읽힌다 (0032와 같음)
notify pgrst, 'reload schema';

-- 기대값: MOCK_INVEST_INSTALLED, policies 0, guards 4, check_ok true, check_bad false
select 'MOCK_INVEST_INSTALLED' as result, (select count(*) from pg_policies where tablename in ('mock_invest_rounds','mock_invest_ballots')) as policies, (select count(*) from pg_trigger t join pg_class c on c.oid = t.tgrelid where c.relname in ('mock_invest_rounds','mock_invest_ballots') and not t.tgisinternal and t.tgname in ('audit_delete','no_truncate')) as guards, public.mock_invest_ballot_valid('[{"team":"B","chips":5,"reason":"a"},{"team":"C","chips":5,"reason":"b"}]'::jsonb, 'A', 'D') as check_ok, public.mock_invest_ballot_valid('[{"team":"B","chips":6,"reason":"a"},{"team":"C","chips":4,"reason":"b"}]'::jsonb, 'A', 'D') as check_bad;

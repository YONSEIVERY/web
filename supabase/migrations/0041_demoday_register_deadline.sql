-- supabase/migrations/0041_demoday_register_deadline.sql
--
-- 데모데이 참관 신청 마감 시각. 지나면 신청 페이지와 서버 액션이 스스로
-- 닫는다. 비어 있으면 지금처럼 register_open 토글과 행사 종료만 본다.
--
-- 순서: 이 SQL을 먼저 실행하고 코드를 배포한다. 어드민 회차 편집이 이
-- 칸을 함께 저장하므로 거꾸로 나가면 저장이 실패한다.

alter table public.demoday_events add column if not exists register_deadline timestamptz;
comment on column public.demoday_events.register_deadline is '참관 신청 마감 시각(선택). 지나면 자동으로 닫힌다';
notify pgrst, 'reload schema';

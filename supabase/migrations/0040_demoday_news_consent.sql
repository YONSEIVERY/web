-- supabase/migrations/0040_demoday_news_consent.sql
--
-- 데모데이 참관 신청에 "다음 행사 소식 받기" 동의(선택)를 더한다.
-- 신청 연락처는 행사 운영 목적으로 받은 것이라, 다음 기수 홍보에 쓰려면
-- 별도 동의가 있어야 한다. 기존 신청 행은 전부 미동의(false)로 남는다.
-- 동의 시점은 created_at이다.
--
-- 순서: 이 SQL을 먼저 실행하고 코드를 배포한다.

alter table public.demoday_attendees add column if not exists news_consent boolean not null default false;
comment on column public.demoday_attendees.news_consent is '다음 데모데이·행사 소식 이메일·문자 수신 동의(선택)';
notify pgrst, 'reload schema';

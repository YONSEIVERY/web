-- supabase/migrations/0039_demoday_attendee_details.sql
--
-- 데모데이 참관 신청에 명찰·네트워킹·촬영 동의·문의 칸을 더한다.
-- 명찰 인쇄(한 줄 소개), 네트워킹 인원 파악, 촬영·게시 동의 기록이 목적이다.
-- 전부 선택 항목이라 기존 신청 행은 그대로 유효하다.
--
-- 순서: 이 SQL을 먼저 실행하고 코드를 배포한다. 거꾸로 나가도 신청은
-- 접수되지만(서버 액션이 새 칸을 빼고 다시 저장) 새 칸의 값은 알림 메일에만
-- 실리고 명단에는 빠진다.

alter table public.demoday_attendees
  add column if not exists one_liner text
    check (one_liner is null or char_length(one_liner) <= 20),
  add column if not exists attend_networking boolean,
  add column if not exists photo_consent boolean not null default false,
  add column if not exists inquiry text
    check (inquiry is null or char_length(inquiry) <= 500);

comment on column public.demoday_attendees.one_liner is '명찰에 적는 한 줄 소개(선택, 20자)';
comment on column public.demoday_attendees.attend_networking is '네트워킹 참여 여부(선택). null은 응답 없음';
comment on column public.demoday_attendees.photo_consent is '행사 사진·영상 촬영과 홍보 사용 동의(선택)';
comment on column public.demoday_attendees.inquiry is '신청자가 적은 문의 사항(선택, 500자)';

notify pgrst, 'reload schema';

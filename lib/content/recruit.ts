/**
 * /recruit page content - 44기 모집 시즌 카피.
 *
 * 시즌마다 이 파일만 갱신한다. 접수 open/close는 코드가 아니라
 * 어드민(/admin/recruit)의 recruit_rounds.apply_open 토글이 결정한다.
 *
 * ⚠️ 일정·유의사항 값은 44기 제01차 운영위 회의록 기준. 확정 전 변동 시
 * 여기만 고치면 된다.
 */

export const RECRUIT = {
  hero: {
    headlineLine1: '함께 창업할 사람을 찾습니다.',
    subline:
      '연세대학교 창업학회 VERY가 44기 학회원을 모집합니다. 한 학기 동안 아이디어를 실제 제품으로 만들고 데모데이에서 피칭합니다.',
  },
  schedule: {
    label: 'SCHEDULE',
    title: '모집 일정',
    items: [
      { mono: 'APPLY', label: '서류 접수', value: '~ 8.23(일) 23:59' },
      { mono: 'DOCS', label: '서류 결과 발표', value: '8.25(화)' },
      { mono: 'INTERVIEW', label: '면접', value: '8.28(금) ~ 8.29(토)' },
      { mono: 'FINAL', label: '최종 합격자 발표', value: '9.1(화)' },
      { mono: 'OT', label: 'OT · 1주차 세션', value: '9.3(목), 합격자 전원 필참' },
    ],
  },
  howTo: {
    label: 'HOW TO APPLY',
    title: '지원 방법',
    steps: [
      '아래 버튼에서 지원서 양식을 내려받아 작성합니다.',
      '작성한 지원서를 PDF로 저장합니다. (10MB 이하)',
      '이 페이지 하단 폼에 인적사항과 함께 PDF를 업로드하면 접수가 완료됩니다.',
    ],
    // 44기부터 양식을 도메인에서 직접 배포한다 (노션 의존 종료).
    formTemplateUrl: '/downloads/very44-application.docx',
    formTemplateDownloadName: 'VERY44기_이름_지원서.docx',
    formTemplateLabel: '지원서 양식 내려받기 (.docx)',
    fileRules: {
      application: '파일명: VERY44기_이름_지원서.pdf · PDF · 10MB 이하',
      businessPlan:
        '파일명: VERY44기_이름_사업계획서 · 형식 자유(pdf/docx/hwp/pptx 등) · 10MB 이하',
      portfolio:
        'ZIP 1개 · 30MB 이하 · 링크 자료(GitHub, 영상 등)는 링크를 정리한 텍스트 파일로 압축에 포함',
    },
  },
  notice: {
    label: 'NOTICE',
    title: '지원 전 유의사항',
    items: [
      '활동 기간: 2026.9.3(목) ~ 2027.1.23(토)',
      '정규 세션: 매주 목요일 19:00 ~ 21:00',
      '정규 세션 장소: 마루180, 창업허브, 디캠프, 연세대학교 공학관 등 서울 각지',
      'MT: 9.19(토) ~ 9.20(일)',
      '데모데이: 2027.1.23(토)',
      '정규 세션, OT, MT, 데모데이는 필참이며, 3회 이상 결석 시 제명 및 정회원 인정 불가',
    ],
  },
  deadlineNotice: {
    title: '44기 서류 접수가 마감되었습니다.',
    body: '서류 결과는 8.25(화)에 개별 안내드립니다. 지원해주신 모든 분께 감사드립니다.',
  },
  closedNotice: {
    title: '지금은 접수 기간이 아닙니다.',
    body: '모집 일정은 인스타그램에 가장 먼저 공지합니다. 모집이 시작되면 이 페이지에서 접수하실 수 있습니다.',
  },
  contactNote:
    '문의: yonseivery1997@gmail.com · @very_yonsei',
} as const

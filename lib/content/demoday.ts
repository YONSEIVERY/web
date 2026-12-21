/**
 * /demoday 정적 카피.
 *
 * 회차별로 바뀌는 정보(헤드라인의 회차 표기, 일정, 포스터, 신청 폼 옵션,
 * 과거 회차 목록)는 모두 `demoday_events` 테이블에서 가져온다. 여기 남는
 * 것은 시즌이 바뀌어도 그대로 유지되는 톤·카피뿐이다.
 *
 * Tone: VERY_43기_OT.pdf p.4 - "데모데이 / #IR PITCH #MVP". CEO/VC 심사역
 * 앞 IR 피칭이라는 프레임을 유지한다. 이 페이지에서는 학회 팀을 "Unit"이 아닌
 * "창업팀"으로 표기 (회장 지침). FIELD 어휘는 /contact recruit에서만 사용.
 */
export const DEMODAY = {
  hero: {
    /** 회차마다 새로 정하는 행사명. 43기 VERIFY, 44기 VERY:ATION. 새 포스터가 나오면 바꾼다. */
    eventTitle: 'VERY:ATION',
    /** 현재 회차가 없을 때만 쓰는 폴백. 회차가 있으면 volume으로 렌더한다. */
    headlineLine1: 'VERY 데모데이',
    headlineLine2: '',
    subline:
      '한 학기 동안 준비한 프로젝트를 CEO와 VC 심사역 앞에서 피칭하고 평가받습니다.',
    /** 회차 종료 후 히어로에 붙는 안내. {next}는 다음 기수 숫자로 치환. */
    endedNote:
      '이 회차는 종료되었습니다. 다음 데모데이는 VERY {next}기의 학기 말에 진행합니다.',
  },
  about: {
    label: 'WHAT IS IT',
    title: '아이디어를 창업으로',
    body: '데모데이는 학회의 창업팀이 CEO와 VC 심사역 앞에서 IR 피칭을 하고 평가와 투자 검토를 받는 행사입니다. 한 학기 동안 준비한 사업을 외부 청중에게 공개합니다.',
  },
  format: {
    label: 'FORMAT',
    title: '모든 창업팀이 참가하는 최종 IR 피칭',
    body: '팀마다 IR 피칭을 하고 심사를 받습니다. 동문과 교수진도 참관합니다.',
    stats: [
      { value: '1일', label: 'ONE STAGE', note: '학기 말 하루 진행' },
      { value: '10+', label: 'TEAMS', note: '액팅 · 알럼나이 팀' },
      { value: '100+', label: 'GUESTS', note: '심사역 · 동문 · 교내 게스트' },
    ],
  },
  volumes: {
    label: 'RECENT VOLUMES',
    title: '지난 데모데이',
  },
  audience: {
    label: 'AUDIENCE',
    title: '이런 분들이 참석합니다',
    /** 회차 종료 후에는 과거 회차 기록 톤으로 제목을 바꾼다. */
    titleEnded: '이런 분들이 참석했습니다',
    items: [
      {
        mono: 'ALUMNI',
        title: '학회 동문',
        body: '직전 기수 수료생과 역대 회장단, 창업한 동문이 참석합니다.',
      },
      {
        mono: 'INVESTORS',
        title: '투자자 · 액셀러레이터',
        body: 'CEO와 VC 심사역이 IR 피칭을 직접 평가합니다. 이후 후속 미팅과 투자 검토로 이어지기도 합니다.',
      },
      {
        mono: 'FACULTY',
        title: '교수 · 산학 파트너',
        body: '연세대학교 창업 프로그램과 산학 협력을 함께하는 교내외 관계자가 참석합니다.',
      },
    ],
  },
  schedule: {
    label: 'SCHEDULE',
    title: '타임테이블',
  },
  closing: {
    label: 'JOIN',
    title: '다음 데모데이에서 피칭할 팀을 찾습니다.',
    body: '다음 기수 모집 일정은 지원 페이지와 인스타그램에서 확인하실 수 있습니다.',
    primary: { label: 'RECRUIT', href: '/recruit' as const },
    secondary: {
      label: '@VERY_YONSEI',
      href: 'https://instagram.com/very_yonsei',
    },
  },
} as const

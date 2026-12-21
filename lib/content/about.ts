/**
 * /about page content.
 *
 * Eight blocks: Hero, Origin, Manifesto, Core Value, Mindset, What We Do,
 * Leadership, Closing.
 *
 * 문체(2026-12-21 학회장 지시): 지반·착지·받치다 같은 비유와 잘 안 쓰는
 * 순우리말을 쓰지 않는다. 실제로 말하는 한자어·외래어로, 합니다체 문장으로 쓴다.
 * Hero 제목(아이디어가 현실을 처음 마주하는 땅)만 VERY BI 문서의 슬로건이라 유지한다.
 *
 * Core Value(KNOWLEDGE/EXPERIENCE/NETWORK) and Mindset(인재상) are lifted
 * verbatim from VERY_43기_OT.pdf p.5-6 - do not paraphrase. The OT deck
 * is what every recruit reads first, so the on-site copy must match.
 */
export const ABOUT = {
  hero: {
    headlineLine1: '아이디어가 현실을',
    headlineLine2: '처음 마주하는 땅',
    subline:
      '아이디어를 실제 시장에서 검증하는 연세대학교 창업학회입니다.',
  },
  origin: {
    label: 'ORIGIN',
    title: 'Since 1997',
    body: '1997년 벤처창업연구회로 발족한, 연세대학교에서 가장 오래된 창업학회입니다.',
    milestones: [
      { year: '1997', label: 'FOUNDED', note: '벤처창업연구회로 발족' },
    ],
  },
  manifesto: {
    label: 'MANIFESTO',
    title: '실패를 다루는 방식',
    body: '실행하고, 실패하고, 다시 실행합니다. VERY는 한 학기 동안 이 사이클을 반복하며 성장합니다.',
    lines: [
      'Fail Forward · 실패를 피하지 않고 성장의 방법으로 활용한다.',
      'Low Barrier, High Intensity · 진입 장벽은 낮게, 활동 강도는 높게 유지한다.',
      'Real-world Deployment · 프로덕트를 시장에 바로 내놓고 검증한다.',
    ],
  },
  coreValue: {
    label: 'CORE VALUE',
    title: 'VERY의 핵심가치',
    body: 'VERY가 가장 중요하게 생각하는 세 가지입니다.',
    items: [
      {
        mono: 'KNOWLEDGE',
        title: '지식',
        body: '체계적인 커리큘럼으로 성공적 창업을 위한 지식들을 습득합니다.',
      },
      {
        mono: 'EXPERIENCE',
        title: '경험',
        body: '창업 여정의 시행착오와 성공을 함께하며, 실전 경험을 통해 성장합니다.',
      },
      {
        mono: 'NETWORK',
        title: '사람',
        body: '좋은 팀원이 창업의 시작입니다. VERY는 좋은 사람과의 만남의 장이 됩니다.',
      },
    ],
  },
  mindset: {
    label: 'MINDSET',
    title: 'VERY가 찾는 사람',
    body: '창업에 대한 진심과 실행력, 두 가지를 봅니다.',
    items: [
      {
        mono: 'SINCERITY',
        title: '창업에 진심인 사람',
        bullets: [
          '세상을 바꿀 사람',
          '10년 뒤에도 스타트업씬에 있을 사람',
          '휴학도 불사할 사람',
        ],
      },
      {
        mono: 'EXECUTION',
        title: '실행력',
        bullets: [
          '고객을 직접 만나는 사람',
          '비전을 즉시 행동으로 옮기는 사람',
          '실패에 대한 두려움이 없는 사람',
        ],
      },
    ],
  },
  whatWeDo: {
    label: 'WHAT WE DO',
    title: 'VERY의 네 가지 활동',
    items: [
      {
        monoLabel: 'SESSIONS',
        title: '주간 세션',
        body: '정규 커리큘럼 4단계(10만플·프리토타이핑·아이디어톤·데모데이)와 스터디·인사이트·컨벤션 세션을 매주 병행합니다.',
        href: '/sessions',
      },
      {
        monoLabel: 'DEMODAY',
        title: '데모데이',
        body: '학기 말에 CEO·VC 심사역 앞에서 IR 피칭을 진행하고, 그 결과가 실제 평가와 투자로 이어집니다.',
        href: '/demoday',
      },
      {
        monoLabel: 'ALUMNI',
        title: '알럼나이 네트워크',
        body: '재학생과 졸업생을 연결하는 네트워크입니다. 멘토링, 투자, 팀 합류로 이어집니다.',
        href: '/cohorts#alumni',
      },
      {
        monoLabel: 'PARTNERS',
        title: '산학·시장 파트너',
        body: '기업, VC, 교내 창업 지원 프로그램과 협력하며, 학회원에게 시장과 투자자를 만날 기회를 제공합니다.',
        href: '/partners',
      },
    ],
  },
  leadership: {
    label: 'LEADERSHIP',
    title: '44기 회장단',
    members: [
      {
        roleMono: 'PRESIDENT',
        role: '학회장',
        name: '고민서',
        monoName: 'MINSEO KO',
      },
      {
        roleMono: 'VICE PRESIDENT',
        role: '부학회장',
        name: '임서현',
        monoName: 'SEOHYUN LIM',
      },
    ],
  },
  closing: {
    label: 'NEXT',
    title: '다음 기수 학회원을 찾습니다.',
    body: '궁금한 점은 메일이나 DM으로 문의해주세요. 모집 일정은 인스타그램에 가장 먼저 공지합니다.',
    primary: { label: 'CONTACT', href: '/contact' as const },
    secondary: {
      label: '@VERY_YONSEI',
      href: 'https://instagram.com/very_yonsei',
    },
  },
} as const

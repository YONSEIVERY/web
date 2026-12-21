/**
 * /partners page content.
 *
 * 문체(2026-12-21 학회장 지시): 지반·착지·받치다 같은 비유와 잘 안 쓰는
 * 순우리말을 쓰지 않는다. 실제로 말하는 한자어·외래어로, 합니다체 문장으로 쓴다.
 *
 * Roster lists this volume's confirmed partners. Three categories
 * (corporate / capital / academic) describe what kind of company each
 * partner is - they do NOT describe the partnership terms. The society
 * has decided not to expose deal specifics (sponsorship, AC commitment,
 * etc.) publicly; every partner is framed identically as "파트너십을
 * 통한 상호 교류" on the site. Per-row `note` is a one-line company
 * descriptor only.
 */
export const PARTNERS = {
  hero: {
    headlineLine1: '학회와 시장을',
    headlineLine2: '연결하는 파트너',
    subline:
      '기업, VC, 대학이 VERY의 파트너로 함께하고 있습니다.',
  },
  intro: {
    label: 'WHY',
    title: '파트너십이 필요한 이유',
    body: '기업에서는 시장의 실제 문제를, VC에게서는 투자자의 관점을 배웁니다. 학교는 프로그램과 공간을 지원합니다.',
  },
  categories: {
    label: 'CATEGORIES',
    title: '파트너 유형',
    items: [
      {
        num: '01',
        mono: 'CORPORATE',
        title: '기업 파트너',
        body: '실제 시장 문제를 학회 팀에 제안합니다. 도메인 리서치, 현장 방문, PoC로 협업합니다.',
      },
      {
        num: '02',
        mono: 'CAPITAL',
        title: 'VC · 액셀러레이터',
        body: '데모데이에 참석해 학회 팀과 첫 투자 미팅을 진행합니다. 동문 네트워크를 통해 시드, 시리즈 투자로 이어지기도 합니다.',
      },
      {
        num: '03',
        mono: 'ACADEMIC',
        title: '교내 · 산학',
        body: '연세대학교 창업 프로그램, 교수진, 교내 창업 기관과 협력합니다. 정규 프로그램, 지원금, 공간을 학회 활동에 활용합니다.',
      },
    ],
  },
  roster: {
    label: 'CURRENT VOLUME',
    title: '이번 학기 파트너',
    note: '새로 합류하는 파트너는 인스타그램에 가장 먼저 공지합니다.',
  },
  engage: {
    label: 'ENGAGE',
    title: '파트너십 진행 방식',
    items: [
      {
        mono: 'BRIEF',
        title: '협업 주제 제안',
        body: '해결하고 싶은 시장 문제나 도메인을 한두 문단으로 정리해 보내주세요. 학회 팀이 리서치 단계에서 검토합니다.',
      },
      {
        mono: 'PROGRAM',
        title: '학기 중 세션 진행',
        body: '워크숍, 게스트 토크, 현장 방문 형태로 한 학기 동안 함께합니다. 세부 일정은 학기 시작 전에 조율합니다.',
      },
      {
        mono: 'STAGE',
        title: '데모데이 참여',
        body: '학기 말 데모데이에 심사위원이나 청중으로 참여하고, 관심 있는 팀과 후속 미팅을 진행하실 수 있습니다.',
      },
    ],
  },
  closing: {
    label: 'CONTACT',
    title: 'VERY와 함께할 파트너를 찾습니다.',
    body: '파트너십은 학기 단위로 운영하며 자리가 한정되어 있습니다. 학기 시작 전에 메일로 문의해주세요.',
    primary: { label: 'CONTACT', href: '/contact' as const },
    secondary: {
      label: '@VERY_YONSEI',
      href: 'https://instagram.com/very_yonsei',
    },
  },
} as const

// 마퀴 배너 로고 목록은 partners 테이블(marquee_logo_url 컬럼)로 이전.
// components/site/partner-marquee.tsx가 lib/partners/queries.ts의
// getMarqueePartners()로 조회한다.

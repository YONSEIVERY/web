/**
 * /alumni page content.
 *
 * 문체(2026-12-21 학회장 지시): 지반·착지·받치다 같은 비유와 잘 안 쓰는
 * 순우리말을 쓰지 않는다. 실제로 말하는 한자어·외래어로, 합니다체 문장으로 쓴다.
 *
 * Canonical alumni roster is managed in the Supabase admin DB; entries
 * appear here after the operator approves them. Spotlight cards below
 * are intentionally placeholder-shaped so the layout reads as "coming
 * soon" rather than fake. Pull from `STATS` so the counters stay aligned
 * with the home page's marquee.
 */
import { STATS } from './site'

export const ALUMNI = {
  intro: {
    label: 'NETWORK',
    title: '수료 후에도 계속되는 네트워크',
    body: '수료한 선배가 후배 팀의 멘토나 투자자가 되고, 팀에 합류하기도 합니다.',
  },
  stats: {
    label: 'BY THE NUMBERS',
    title: '숫자로 보는 네트워크',
    items: [
      {
        value: String(STATS.yearsActive),
        label: 'YEARS',
        note: '1997년 창립',
      },
      {
        value: String(STATS.cohorts),
        label: 'COHORTS',
        note: '누적 기수',
      },
      {
        value: `${STATS.alumniCount}+`,
        label: 'ALUMNI',
        note: '누적 회원 네트워크',
      },
      {
        value: `${STATS.startupsCount}+`,
        label: 'STARTUPS',
        note: 'VERY 출신 창업팀',
      },
    ],
  },
  spotlight: {
    label: 'SPOTLIGHT',
    title: '알럼나이 창업 기업',
    note: '운영진 검토를 거쳐 순차적으로 공개합니다.',
    items: [
      {
        cohort: 'VOL.40',
        year: '2024',
        name: 'TBA',
        domain: 'B2B SaaS',
        note: '직전 학기 팀에서 출발해 외부 라운드로 이어진 회사. 정식 공개 전.',
      },
      {
        cohort: 'VOL.38',
        year: '2023',
        name: 'TBA',
        domain: 'Consumer · AI',
        note: '학회 데모데이 발표 → 후속 합류 → 시드 라운드 클로즈.',
      },
      {
        cohort: 'VOL.35',
        year: '2022',
        name: 'TBA',
        domain: 'Fintech',
        note: '재학 중 PMF 도달, 졸업 이후 시리즈 A 단계로 진입.',
      },
      {
        cohort: 'VOL.30',
        year: '2019',
        name: 'TBA',
        domain: 'Healthcare',
        note: '학회 동문 공동창업 케이스. 산학 파트너십을 통해 확장.',
      },
    ],
  },
  pathways: {
    label: 'PATHWAYS',
    title: '알럼나이와 함께하는 방법',
    items: [
      {
        mono: 'MENTORSHIP',
        title: '후배 팀 멘토링',
        body: '직전 기수 동문이 후배 팀에 직접 피드백합니다. 학기 중 1:1 멘토링과 학기 말 데모데이에서 만날 수 있습니다.',
      },
      {
        mono: 'FOLLOW-ON',
        title: '창업팀 합류',
        body: '데모데이에서 시작한 팀에 동문이 합류해 회사로 성장한 사례가 있습니다. 학회가 팀과 동문을 연결합니다.',
      },
      {
        mono: 'CAPITAL',
        title: '투자 연결',
        body: '동문 VC와 엔젤 투자자가 학회 팀의 첫 투자 미팅 상대가 되는 경우가 많습니다. 데모데이 발표 후 후속 미팅과 투자 라운드로 이어지기도 합니다.',
      },
    ],
  },
  closing: {
    label: 'JOIN',
    title: '다음 기수 학회원을 찾습니다.',
    body: '궁금한 점은 메일이나 DM으로 문의해주세요. 모집 일정은 인스타그램에 가장 먼저 공지합니다.',
    primary: { label: 'CONTACT', href: '/contact' as const },
    secondary: {
      label: '@VERY_YONSEI',
      href: 'https://instagram.com/very_yonsei',
    },
  },
} as const

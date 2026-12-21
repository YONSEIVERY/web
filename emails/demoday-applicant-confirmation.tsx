import {
  Html,
  Head,
  Preview,
  Body,
  Container,
  Heading,
  Text,
  Hr,
  Section,
  Img,
  Button,
} from '@react-email/components'

interface Props {
  title: string
  when: string | null
  location: string | null
  locationNote: string | null
  schedule: { time: string; label: string }[]
  deadline: string | null
  posterUrl: string | null
  contact: string
}

const FONT =
  "Pretendard, -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif"
const label = { margin: 0, fontSize: '12px', lineHeight: '1.6', color: '#78716c' }
const value = { margin: '2px 0 16px', fontSize: '16px', lineHeight: '1.6', fontWeight: 600, color: '#171717' }
const body = { margin: '0 0 10px', fontSize: '14px', lineHeight: '1.8', color: '#44403c' }

/** 데모데이 참관 신청자 본인에게 보내는 접수 확인 메일. */
export default function DemodayApplicantConfirmation(p: Props) {
  return (
    <Html lang="ko">
      <Head />
      <Preview>{[p.when, p.location].filter(Boolean).join(', ')}</Preview>
      <Body style={{ fontFamily: FONT, background: '#f5f5f4', margin: 0, padding: '24px 12px' }}>
        <Container style={{ background: '#ffffff', maxWidth: '560px', borderRadius: '16px', overflow: 'hidden' }}>
          {p.posterUrl && (
            // 원본은 1MB가 넘는다. 사이트의 이미지 최적화 주소로 줄여 싣는다.
            <Img
              src={`https://yonseivery.com/_next/image?url=${encodeURIComponent(p.posterUrl)}&w=1080&q=75`}
              alt={`${p.title} 포스터`}
              width="560"
              style={{ width: '100%', height: 'auto', display: 'block', borderBottom: '1px solid #e7e5e4' }}
            />
          )}
          <Section style={{ padding: '32px 32px 8px' }}>
            <Heading as="h1" style={{ margin: '0 0 12px', fontSize: '22px', lineHeight: '1.4', color: '#171717' }}>
              참관 신청이 접수되었습니다
            </Heading>
            <Text style={body}>{p.title}에 신청해 주셔서 감사합니다. 행사 당일에 뵙겠습니다.</Text>
          </Section>
          <Section style={{ padding: '8px 32px 0' }}>
            {p.when && (
              <>
                <Text style={label}>일시</Text>
                <Text style={value}>{p.when}</Text>
              </>
            )}
            {p.location && (
              <>
                <Text style={label}>장소</Text>
                <Text style={value}>
                  {p.location}
                  {p.locationNote && (
                    <span style={{ display: 'block', fontSize: '14px', fontWeight: 400, color: '#57534e' }}>
                      {p.locationNote}
                    </span>
                  )}
                </Text>
              </>
            )}
          </Section>
          {p.schedule.length > 0 && (
            <Section style={{ padding: '0 32px' }}>
              <Text style={{ ...label, marginBottom: '6px' }}>타임테이블</Text>
              <table width="100%" cellPadding={0} cellSpacing={0} role="presentation">
                <tbody>
                  {p.schedule.map((s) => (
                    <tr key={s.time + s.label}>
                      <td style={{ padding: '5px 0', width: '112px', fontSize: '13px', color: '#78716c', verticalAlign: 'top' }}>
                        {s.time.replace('-', '~')}
                      </td>
                      <td style={{ padding: '5px 0', fontSize: '14px', color: '#171717' }}>{s.label}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Section>
          )}
          <Section style={{ padding: '24px 32px 32px' }}>
            <Hr style={{ margin: '0 0 20px', borderColor: '#e7e5e4' }} />
            <Text style={body}>
              참석이 어려워지셨거나 신청 내용을 바꾸고 싶으시면 이 메일에 회신해 주세요.
              {p.deadline && ` 명찰을 미리 준비하므로 ${p.deadline}까지 알려주시면 됩니다.`}
            </Text>
            <Button
              href="https://yonseivery.com/demoday"
              style={{ marginTop: '8px', background: '#171717', color: '#ffffff', borderRadius: '999px', padding: '13px 24px', fontSize: '14px', fontWeight: 600 }}
            >
              행사 페이지 보기
            </Button>
          </Section>
        </Container>
        <Text style={{ margin: '16px 0 0', textAlign: 'center', fontSize: '12px', color: '#a8a29e' }}>
          연세대학교 창업학회 VERY · {p.contact}
        </Text>
      </Body>
    </Html>
  )
}

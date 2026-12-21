import type { Metadata } from 'next'

/**
 * 공개 페이지 공통 메타데이터 빌더.
 *
 * 지금까지 각 페이지가 title·description만 선언해 openGraph는 루트
 * 레이아웃 것이 그대로 남았다. Next의 메타데이터 병합은 필드 단위 얕은
 * 병합이라, 카톡에 어느 링크를 공유해도 미리보기가 전부 홈 카드로 떴다.
 *
 * 이미지도 여기서 지정한다. 하위 페이지가 openGraph를 선언하면 루트의
 * app/opengraph-image.png가 이어지지 않아 공유 카드에 그림이 빠졌다(12/21 실측).
 */
export function pageMeta({
  title,
  description,
  path,
  robots,
  imageUrl,
}: {
  title: string
  description: string
  /** 캐노니컬과 OG url에 쓰는 절대 경로. 예: '/recruit' */
  path: string
  robots?: Metadata['robots']
  /** 공유 카드에 쓸 그림. 없으면 학회 기본 이미지. 예: 데모데이 포스터 */
  imageUrl?: string | null
}): Metadata {
  const cardTitle = `${title} · VERY`
  const image = imageUrl
    ? { url: imageUrl, alt: cardTitle }
    : {
        url: '/opengraph-image.png',
        width: 1080,
        height: 1080,
        alt: 'VERY · 연세대학교 창업학회',
      }
  return {
    title,
    description,
    ...(robots ? { robots } : {}),
    alternates: { canonical: path },
    openGraph: {
      // 루트의 title.template은 openGraph에 적용되지 않으므로 직접 붙인다.
      title: cardTitle,
      description,
      url: path,
      siteName: 'VERY',
      locale: 'ko_KR',
      type: 'website',
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: cardTitle,
      description,
      images: [image.url],
    },
  }
}

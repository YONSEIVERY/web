import type { NextConfig } from 'next'

const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000; includeSubDomains',
  },
]

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typedRoutes: true,
  poweredByHeader: false,
  // exceljs는 dynamic require(archiver/unzipper 등)를 써서 Next.js 서버 번들에
  // 포함되면 런타임에 500으로 실패한다. 외부 패키지로 표시해 native require로
  // 로드하도록 한다.
  serverExternalPackages: ['exceljs'],
  // 포스터 업로드(server action)는 최대 5MB까지 허용한다(uploadDemodayPoster).
  // Next.js 기본 1MB 한도 그대로면 파일이 server action에 도달하지 못해 400으로 막힌다.
  experimental: {
    serverActions: { bodySizeLimit: '6mb' },
    // 클라이언트 라우터 캐시. 포털은 전 라우트가 force-dynamic이라 이 값이
    // 없으면 방금 본 화면으로 되돌아가도 서버 왕복(인증 2회 포함)을 전부
    // 다시 친다. 30초면 탭을 오가는 체감 구간을 덮고, 서버 액션 이후에는
    // revalidatePath가 캐시를 무효화하므로 낡은 화면이 굳지 않는다.
    staleTimes: { dynamic: 30 },
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'prod-files-secure.s3.us-west-2.amazonaws.com' },
      { protocol: 'https', hostname: 's3.us-west-2.amazonaws.com' },
      { protocol: 'https', hostname: 'www.notion.so' },
      { protocol: 'https', hostname: 'notion.so' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: '*.supabase.co' },
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ]
  },
  async rewrites() {
    // 12/23 연말 세션 진행 화면. public의 정적 HTML을 짧은 주소로 보여 준다.
    return [{ source: '/1223', destination: '/1223/index.html' }]
  },
  async redirects() {
    // /admin/leadership · 하위 페이지는 P7에서 cohort_members로 통합되며
    // 삭제됨. 북마크·이전 세션 링크가 남아 있어도 이 리다이렉트가 처리한다.
    return [
      {
        source: '/admin/leadership',
        destination: '/admin/members',
        permanent: true,
      },
      {
        source: '/admin/leadership/:path*',
        destination: '/admin/members',
        permanent: true,
      },
      // 2026-10-27 상단 메뉴 개편: 알럼나이 페이지를 학회원(/cohorts) 아래로
      // 합쳤다. 옛 링크와 검색 결과가 끊기지 않게 돌린다. /alumni/register는 그대로다.
      {
        source: '/alumni',
        destination: '/cohorts#alumni',
        permanent: false,
      },
      // 44기 어워즈 투표 폼. 진행 화면의 QR과 톡방 공지가 이 주소를 쓴다.
      {
        source: '/vote',
        destination:
          'https://docs.google.com/forms/d/1MXUa0HLgnuGiukTRf6FH6V-1LF9BzMyo2gp4B4WmGP0/viewform',
        permanent: false,
      },
    ]
  },
}

export default nextConfig

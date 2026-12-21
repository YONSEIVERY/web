import 'server-only'
import { supabaseService } from '@/lib/supabase/service'

export type PartnerCategory = 'CORPORATE' | 'CAPITAL' | 'ACADEMIC'

export interface Partner {
  id: string
  name: string
  category: PartnerCategory
  oneLiner: string
  logoUrl: string | null
  sortOrder: number
}

export async function getPartners(): Promise<Partner[]> {
  try {
    // partners에는 신청자 이름·이메일이 함께 있어 공개 읽기 정책이 없다. anon으로
    // 읽으면 오류 없이 빈 목록이 온다. 서비스 롤로 읽되 공개 칸과 승인·노출된
    // 행만 고른다(lib/partners/queries.ts의 마퀴 조회와 같은 조건).
    const { data, error } = await supabaseService
      .from('partners')
      .select('id, name, category, one_liner, logo_url, sort_order')
      .eq('status', 'approved')
      .eq('published', true)
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true })
    if (error || !data) return []
    return data.map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category as PartnerCategory,
      oneLiner: r.one_liner,
      logoUrl: r.logo_url,
      sortOrder: r.sort_order,
    }))
  } catch {
    return []
  }
}

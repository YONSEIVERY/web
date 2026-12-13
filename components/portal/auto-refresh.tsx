'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

/** 서버 컴포넌트를 주기적으로 다시 그린다. 순위 송출 화면용. */
export function AutoRefresh({ seconds }: { seconds: number }) {
  const router = useRouter()
  useEffect(() => {
    const id = setInterval(() => router.refresh(), seconds * 1000)
    return () => clearInterval(id)
  }, [router, seconds])
  return null
}

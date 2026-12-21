'use client'
import { createClient } from '@/lib/supabase/browser'

export function SignInButton() {
  return (
    <button
      onClick={async () => {
        const supabase = createClient()
        await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: `${location.origin}/members/auth/callback`,
            queryParams: { prompt: 'select_account' },
          },
        })
      }}
      className="btn btn-primary w-full"
    >
      Google로 로그인
    </button>
  )
}

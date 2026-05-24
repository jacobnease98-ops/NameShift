import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'

export default function AuthCallbackPage() {
  const navigate = useNavigate()
  const ran = useRef(false)

  useEffect(() => {
    if (ran.current) return
    ran.current = true

    const handle = async () => {
      // Supabase exchanges the code from the URL for a session automatically
      // when detectSessionInUrl is enabled (default). We just need to wait
      // for the session to be set, then redirect.
      const { data: { session }, error } = await supabase.auth.getSession()

      if (error) {
        console.error('Auth callback error:', error)
        navigate('/login?error=auth_failed', { replace: true })
        return
      }

      if (session) {
        // Check if this is a password reset flow
        const hash = window.location.hash
        if (hash.includes('type=recovery')) {
          navigate('/auth/reset-password', { replace: true })
          return
        }
        navigate('/dashboard', { replace: true })
      } else {
        // Session not ready yet — Supabase may still be processing the code
        const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(
          window.location.href
        )
        if (exchangeError || !data.session) {
          navigate('/login', { replace: true })
          return
        }
        navigate('/dashboard', { replace: true })
      }
    }

    handle()
  }, [navigate])

  return (
    <div className="min-h-screen flex items-center justify-center text-muted-foreground">
      Finishing sign-in…
    </div>
  )
}

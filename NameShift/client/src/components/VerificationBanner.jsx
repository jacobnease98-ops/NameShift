import { useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'

const GRACE_DAYS = 7

function isWithinGrace(user) {
  if (!user?.created_at) return true
  const created = new Date(user.created_at)
  const now = new Date()
  const daysSince = (now - created) / (1000 * 60 * 60 * 24)
  return daysSince < GRACE_DAYS
}

export default function VerificationBanner() {
  const { user } = useAuthStore()
  const [resent, setResent] = useState(false)
  const [sending, setSending] = useState(false)

  if (!user || user.email_confirmed_at) return null

  const withinGrace = isWithinGrace(user)

  const resendEmail = async () => {
    setSending(true)
    await supabase.auth.resend({ type: 'signup', email: user.email })
    setResent(true)
    setSending(false)
  }

  if (!withinGrace) {
    return (
      <div className="bg-destructive text-destructive-foreground px-4 py-3 text-sm flex items-center justify-between gap-4">
        <span>
          Your email <strong>{user.email}</strong> is unverified.
          Please verify to continue using NameShift.
        </span>
        <Button size="sm" variant="secondary" onClick={resendEmail} disabled={sending || resent}>
          {resent ? 'Sent!' : sending ? 'Sending…' : 'Resend email'}
        </Button>
      </div>
    )
  }

  return (
    <div className="bg-yellow-50 border-b border-yellow-200 text-yellow-800 px-4 py-2 text-sm flex items-center justify-between gap-4">
      <span>
        Please verify your email address. Check your inbox for a link from NameShift.
      </span>
      <Button size="sm" variant="outline" onClick={resendEmail} disabled={sending || resent}
        className="border-yellow-400 text-yellow-800 hover:bg-yellow-100">
        {resent ? 'Sent!' : sending ? 'Sending…' : 'Resend'}
      </Button>
    </div>
  )
}

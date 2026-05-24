import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProfile } from '@/hooks/useProfile'

/**
 * Dashboard is a smart router:
 * - No certificate → go to certificate form
 * - Has certificate → go to checklist
 */
export default function DashboardPage() {
  const navigate = useNavigate()
  const { data: profile, isLoading } = useProfile()

  useEffect(() => {
    if (isLoading) return
    if (!profile?.hasCertificate) {
      navigate('/certificate', { replace: true })
    } else {
      navigate('/checklist', { replace: true })
    }
  }, [profile, isLoading, navigate])

  return (
    <div className="min-h-screen flex items-center justify-center text-muted-foreground">
      Loading…
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/button'
import { CheckCircle, FileText } from 'lucide-react'

export default function PaymentSuccessPage() {
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('session_id')
  const qc = useQueryClient()
  const user = useAuthStore(s => s.user)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // Invalidate payment cache so checklist unlocks immediately
    qc.invalidateQueries({ queryKey: ['payment', user?.id] })
    // Brief pause for the Stripe webhook to process, then mark ready
    const t = setTimeout(() => setReady(true), 1500)
    return () => clearTimeout(t)
  }, [qc, user?.id])

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Payment confirmed</h1>
        <p className="text-muted-foreground mb-8">
          Your forms are ready. The SS-5 is waiting for you — start there.
        </p>

        <div className="bg-muted rounded-lg p-4 mb-8 text-left">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-4 h-4 text-primary" />
            <span className="font-medium text-sm">What you unlocked</span>
          </div>
          <ul className="text-sm text-muted-foreground space-y-1 ml-6 list-disc">
            <li>SS-5 (Social Security) — pre-filled with your information</li>
            <li>DL 44 (California DMV) — pre-filled reference sheet</li>
            <li>Voter Registration update guide</li>
            <li>Full 9-step checklist with completion tracking</li>
          </ul>
        </div>

        <Button asChild size="lg" className="w-full">
          <Link to="/checklist">Go to my checklist →</Link>
        </Button>
      </div>
    </div>
  )
}

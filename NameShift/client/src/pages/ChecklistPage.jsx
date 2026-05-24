import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useChecklist, useToggleChecklist, usePaymentStatus } from '@/hooks/useChecklist'
import { useProfile } from '@/hooks/useProfile'
import api from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import VerificationBanner from '@/components/VerificationBanner'
import DownloadModal from '@/components/DownloadModal'
import { CheckCircle, Circle, Lock, ExternalLink, FileText, AlertCircle } from 'lucide-react'

export default function ChecklistPage() {
  const { user, signOut } = useAuthStore()
  const navigate = useNavigate()
  const [paymentLoading, setPaymentLoading] = useState(false)
  const [paymentError, setPaymentError] = useState('')

  const { data: checklist = [], isLoading: checklistLoading } = useChecklist()
  const { data: profile, isLoading: profileLoading } = useProfile()
  const { data: paymentData } = usePaymentStatus()
  const toggleMutation = useToggleChecklist()

  const hasPaid = paymentData?.paid || false
  const completed = checklist.filter(i => i.completed).length
  const total = checklist.length
  const progress = total ? Math.round((completed / total) * 100) : 0

  const handleSignOut = async () => {
    await signOut()
    navigate('/', { replace: true })
  }

  const handlePay = async () => {
    setPaymentError('')
    setPaymentLoading(true)
    try {
      const { data } = await api.post('/payment/create-checkout-session')
      if (data.alreadyPaid) {
        window.location.reload()
        return
      }
      window.location.href = data.url
    } catch (err) {
      setPaymentError(err.response?.data?.error || 'Payment unavailable — check back soon.')
    } finally {
      setPaymentLoading(false)
    }
  }

  const isLoading = checklistLoading || profileLoading

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        Loading your checklist…
      </div>
    )
  }

  // If no certificate data yet, send them to the form
  if (!profile?.hasCertificate) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <h2 className="text-xl font-semibold mb-2">First, tell us about your name change</h2>
          <p className="text-muted-foreground mb-4">We need a few details to personalize your checklist and pre-fill your forms.</p>
          <Button asChild><Link to="/certificate">Enter my information →</Link></Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <VerificationBanner />

      {/* Nav */}
      <nav className="border-b px-6 py-3 flex items-center justify-between">
        <span className="font-bold text-lg tracking-tight">NameShift</span>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground hidden sm:block">{user?.email}</span>
          <Button variant="ghost" size="sm" onClick={handleSignOut}>Sign out</Button>
        </div>
      </nav>

      <div className="flex-1 max-w-3xl mx-auto w-full px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Your California name change checklist</h1>
          <p className="text-muted-foreground mt-1">Complete these in order — each step depends on the one before it.</p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-medium">{completed} of {total} completed</span>
            <span className="text-muted-foreground">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Checklist items */}
        <div className="flex flex-col gap-3 mb-8">
          {checklist.map((agency, i) => {
            const locked = !hasPaid && i > 0
            const hasForm = !!agency.formId

            return (
              <Card
                key={agency.id}
                className={`transition-opacity ${agency.completed ? 'opacity-60' : ''}`}
              >
                <CardContent className="flex items-start gap-4 py-4">
                  {/* Checkbox */}
                  <button
                    onClick={() => !locked && toggleMutation.mutate({ agencyId: agency.id, completed: !agency.completed })}
                    className={`mt-0.5 flex-shrink-0 ${locked ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'}`}
                    aria-label={agency.completed ? 'Mark incomplete' : 'Mark complete'}
                    disabled={locked}
                  >
                    {agency.completed
                      ? <CheckCircle className="w-6 h-6 text-primary" />
                      : <Circle className="w-6 h-6 text-muted-foreground" />
                    }
                  </button>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`font-medium ${agency.completed ? 'line-through text-muted-foreground' : ''}`}>
                        {agency.name}
                      </span>
                      {agency.priority && <Badge className="text-xs">Do first</Badge>}
                      {agency.inPerson && <Badge variant="outline" className="text-xs">In person</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5">{agency.note}</p>
                    <p className="text-xs text-muted-foreground mt-1">Form: {agency.form}</p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    {locked ? (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Lock className="w-3 h-3" />
                        Locked
                      </div>
                    ) : (
                      <div className="flex flex-col gap-1.5 items-end">
                        {agency.formIdFilled && (
                          <DownloadModal
                            formId={agency.formIdFilled}
                            formLabel={`${agency.name} — Pre-filled Form`}
                            buttonLabel="Pre-filled Form"
                          />
                        )}
                        {hasForm && (
                          <DownloadModal
                            formId={agency.formId}
                            formLabel={`${agency.name} — Reference Sheet`}
                            buttonLabel={agency.formIdFilled ? 'Reference Sheet' : 'Download'}
                          />
                        )}
                        {agency.url && (
                          <Button variant="ghost" size="sm" asChild>
                            <a href={agency.url} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="w-3.5 h-3.5 mr-1" />
                              {agency.urlLabel || 'Visit'}
                            </a>
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Paywall banner */}
        {!hasPaid && (
          <div className="rounded-xl border-2 border-primary bg-primary/5 p-6 text-center">
            <FileText className="w-10 h-10 text-primary mx-auto mb-3" />
            <h2 className="text-xl font-bold mb-1">Unlock your pre-filled forms</h2>
            <p className="text-muted-foreground mb-1">
              Your SS-5, DMV DL 44, and Voter Registration docs — filled with your name, filled with your data.
            </p>
            <p className="text-sm text-muted-foreground mb-5">
              Plus: the full checklist unlocks so you can track every step.
            </p>
            {paymentError && (
              <div className="flex items-center gap-2 justify-center text-destructive text-sm mb-3">
                <AlertCircle className="w-4 h-4" />
                {paymentError}
              </div>
            )}
            <Button size="lg" onClick={handlePay} disabled={paymentLoading}>
              {paymentLoading ? 'Redirecting to payment…' : 'Get my forms — $29'}
            </Button>
            <p className="text-xs text-muted-foreground mt-3">One-time payment · No subscription</p>
          </div>
        )}

        {hasPaid && completed === total && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-6 text-center">
            <CheckCircle className="w-10 h-10 text-green-600 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-green-800">You did it!</h2>
            <p className="text-green-700 mt-1">Your name change is complete. Congratulations.</p>
          </div>
        )}
      </div>
    </div>
  )
}

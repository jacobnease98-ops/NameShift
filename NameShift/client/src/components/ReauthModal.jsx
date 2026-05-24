import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

/**
 * Wraps any action that requires re-authentication before proceeding.
 *
 * Usage:
 *   <ReauthModal onConfirm={() => downloadDocument(id)}>
 *     <Button>Download</Button>
 *   </ReauthModal>
 *
 * OAuth users (no password) are told to re-login via their provider instead.
 */
export default function ReauthModal({ children, onConfirm }) {
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { reauth, user } = useAuthStore()

  // OAuth users won't have a password — detect by provider metadata
  const isOAuthUser = user?.app_metadata?.provider !== 'email'

  const handleConfirm = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await reauth(password)
      setOpen(false)
      setPassword('')
      onConfirm()
    } catch (err) {
      setError('Incorrect password. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>{children}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-background rounded-lg shadow-lg p-6 w-full max-w-sm">
          <Dialog.Title className="text-lg font-semibold mb-1">Confirm your identity</Dialog.Title>
          <Dialog.Description className="text-sm text-muted-foreground mb-4">
            For your security, please verify your identity before accessing this document.
          </Dialog.Description>

          {isOAuthUser ? (
            <div className="flex flex-col gap-4">
              <p className="text-sm text-muted-foreground">
                You signed in with {user?.app_metadata?.provider}. Please sign out and sign back in to confirm your identity.
              </p>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            </div>
          ) : (
            <form onSubmit={handleConfirm} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="reauth-password">Password</Label>
                <Input
                  id="reauth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoFocus
                  autoComplete="current-password"
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Verifying…' : 'Confirm'}
                </Button>
              </div>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

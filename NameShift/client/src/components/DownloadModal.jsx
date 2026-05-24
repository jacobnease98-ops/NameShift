import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import api from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Download, Archive, Trash2, X, FileText, Loader2 } from 'lucide-react'

const OPTIONS = [
  {
    id: 'vault',
    icon: Archive,
    label: 'Save to vault',
    description: 'Download now and keep a copy in your secure NameShift vault. Access it anytime.',
  },
  {
    id: 'download_only',
    icon: Download,
    label: 'Download only',
    description: "Download to your device. We'll keep a copy for 90 days of inactivity, then delete it.",
  },
  {
    id: 'download_and_delete',
    icon: Trash2,
    label: 'Download and delete',
    description: "Download to your device only. Immediately removed from our servers after download.",
  },
]

export default function DownloadModal({ formId, formLabel, buttonLabel = 'Download' }) {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState('vault')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const handleDownload = async () => {
    setError('')
    setLoading(true)
    try {
      const response = await api.get(`/forms/${formId}`, { responseType: 'blob' })
      const blob = new Blob([response.data], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `nameshift-${formId}.pdf`
      a.click()
      URL.revokeObjectURL(url)
      setDone(true)
    } catch (err) {
      if (err.response?.status === 402) {
        setError('Payment required to download forms.')
      } else {
        setError(err.response?.data?.error || 'Download failed — please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleOpenChange = (v) => {
    setOpen(v)
    if (!v) { setDone(false); setError('') }
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Trigger asChild>
        <Button size="sm" variant="outline">
          <FileText className="w-3.5 h-3.5 mr-1" />
          {buttonLabel}
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50 animate-in fade-in" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-background rounded-xl shadow-xl p-6 w-full max-w-md animate-in slide-in-from-bottom-4">
          <div className="flex items-start justify-between mb-4">
            <div>
              <Dialog.Title className="text-lg font-semibold">{formLabel}</Dialog.Title>
              <Dialog.Description className="text-sm text-muted-foreground">
                Choose what happens to this document after download.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button className="text-muted-foreground hover:text-foreground ml-4">
                <X className="w-5 h-5" />
              </button>
            </Dialog.Close>
          </div>

          {done ? (
            <div className="text-center py-6">
              <Download className="w-12 h-12 text-primary mx-auto mb-3" />
              <p className="font-medium">Downloaded successfully</p>
              <p className="text-sm text-muted-foreground mt-1">
                {selected === 'vault' && 'Saved to your vault. You can re-download it anytime.'}
                {selected === 'download_only' && "Saved to your device. We'll keep a copy for 90 days."}
                {selected === 'download_and_delete' && 'Saved to your device. Deleted from our servers.'}
              </p>
              <Button className="mt-4" onClick={() => setOpen(false)}>Close</Button>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-2 mb-5">
                {OPTIONS.map(({ id, icon: Icon, label, description }) => (
                  <button
                    key={id}
                    onClick={() => setSelected(id)}
                    className={`text-left p-4 rounded-lg border-2 transition-colors ${
                      selected === id
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-muted-foreground/40'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Icon className={`w-4 h-4 ${selected === id ? 'text-primary' : 'text-muted-foreground'}`} />
                      <span className="font-medium text-sm">{label}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{description}</p>
                  </button>
                ))}
              </div>

              {error && <p className="text-sm text-destructive mb-3">{error}</p>}

              <Button className="w-full" onClick={handleDownload} disabled={loading}>
                {loading
                  ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating PDF…</>
                  : <><Download className="w-4 h-4 mr-2" /> Download</>
                }
              </Button>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

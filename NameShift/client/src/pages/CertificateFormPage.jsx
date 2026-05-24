import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import VerificationBanner from '@/components/VerificationBanner'
import { FileText } from 'lucide-react'

const CA_COUNTIES = [
  'Alameda','Alpine','Amador','Butte','Calaveras','Colusa','Contra Costa',
  'Del Norte','El Dorado','Fresno','Glenn','Humboldt','Imperial','Inyo',
  'Kern','Kings','Lake','Lassen','Los Angeles','Madera','Marin','Mariposa',
  'Mendocino','Merced','Modoc','Mono','Monterey','Napa','Nevada','Orange',
  'Placer','Plumas','Riverside','Sacramento','San Benito','San Bernardino',
  'San Diego','San Francisco','San Joaquin','San Luis Obispo','San Mateo',
  'Santa Barbara','Santa Clara','Santa Cruz','Shasta','Sierra','Siskiyou',
  'Solano','Sonoma','Stanislaus','Sutter','Tehama','Trinity','Tulare',
  'Tuolumne','Ventura','Yolo','Yuba',
]

function NameFields({ prefix, legend, values, onChange }) {
  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-1">
        {legend}
      </legend>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${prefix}_first`}>First name *</Label>
          <Input
            id={`${prefix}_first`}
            value={values[`${prefix}_first_name`]}
            onChange={e => onChange(`${prefix}_first_name`, e.target.value)}
            required
            autoComplete="given-name"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${prefix}_middle`}>Middle name</Label>
          <Input
            id={`${prefix}_middle`}
            value={values[`${prefix}_middle_name`]}
            onChange={e => onChange(`${prefix}_middle_name`, e.target.value)}
            placeholder="Optional"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${prefix}_last`}>Last name *</Label>
          <Input
            id={`${prefix}_last`}
            value={values[`${prefix}_last_name`]}
            onChange={e => onChange(`${prefix}_last_name`, e.target.value)}
            required
            autoComplete="family-name"
          />
        </div>
      </div>
    </fieldset>
  )
}

export default function CertificateFormPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const [form, setForm] = useState({
    // Core (required)
    old_first_name: '', old_middle_name: '', old_last_name: '',
    new_first_name: '', new_middle_name: '', new_last_name: '',
    marriage_date: '', county: '',
    // Personal details (optional, used to pre-fill SS-5)
    date_of_birth: '', current_ssn: '',
    phone: '', street_address: '', city: '', state: 'CA', zip_code: '',
  })

  const set = (key, value) => setForm(f => ({ ...f, [key]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      // Send all fields; server treats personal details as optional
      await api.post('/auth/certificate', form)
      navigate('/checklist', { replace: true })
    } catch (err) {
      setError(err.response?.data?.error || err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <VerificationBanner />
      <div className="flex-1 flex items-start justify-center px-4 py-12">
        <div className="w-full max-w-2xl">
          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight">Tell us about your name change</h1>
            <p className="text-muted-foreground mt-2">
              This pre-fills your government forms. Takes about 2 minutes.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* ── Name before marriage ── */}
            <Card className="mb-4">
              <CardHeader>
                <CardTitle className="text-lg">Your name before marriage</CardTitle>
                <CardDescription>Your current legal name — the one on your existing ID</CardDescription>
              </CardHeader>
              <CardContent>
                <NameFields prefix="old" legend="Name before marriage" values={form} onChange={set} />
              </CardContent>
            </Card>

            {/* ── Name after marriage ── */}
            <Card className="mb-4">
              <CardHeader>
                <CardTitle className="text-lg">Your name after marriage</CardTitle>
                <CardDescription>Your new legal name — as you&apos;d like it on all your documents</CardDescription>
              </CardHeader>
              <CardContent>
                <NameFields prefix="new" legend="Name after marriage" values={form} onChange={set} />
              </CardContent>
            </Card>

            {/* ── Marriage details ── */}
            <Card className="mb-4">
              <CardHeader>
                <CardTitle className="text-lg">Marriage details</CardTitle>
                <CardDescription>From your California marriage certificate</CardDescription>
              </CardHeader>
              <CardContent className="grid sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="marriage_date">Date of marriage *</Label>
                  <Input
                    id="marriage_date"
                    type="date"
                    value={form.marriage_date}
                    onChange={e => set('marriage_date', e.target.value)}
                    required
                    max={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="county">County of marriage *</Label>
                  <select
                    id="county"
                    value={form.county}
                    onChange={e => set('county', e.target.value)}
                    required
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <option value="">Select a county…</option>
                    {CA_COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </CardContent>
            </Card>

            {/* ── Personal details for SS-5 (optional) ── */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  Personal details
                  <span className="text-sm font-normal text-muted-foreground ml-1">— optional</span>
                </CardTitle>
                <CardDescription>
                  Used to pre-fill your SS-5 form (Items 2, 4, 15, 16). Skip anything you prefer not to enter.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                {/* DOB + SSN */}
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="date_of_birth">Date of birth</Label>
                    <Input
                      id="date_of_birth"
                      type="date"
                      value={form.date_of_birth}
                      onChange={e => set('date_of_birth', e.target.value)}
                      max={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="current_ssn">Current Social Security number</Label>
                    <Input
                      id="current_ssn"
                      value={form.current_ssn}
                      onChange={e => set('current_ssn', e.target.value)}
                      placeholder="XXX-XX-XXXX"
                      maxLength={11}
                    />
                  </div>
                </div>

                {/* Phone */}
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="phone">Daytime phone number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={form.phone}
                    onChange={e => set('phone', e.target.value)}
                    placeholder="(555) 555-5555"
                    autoComplete="tel"
                  />
                </div>

                {/* Address */}
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="street_address">Street address</Label>
                  <Input
                    id="street_address"
                    value={form.street_address}
                    onChange={e => set('street_address', e.target.value)}
                    placeholder="123 Main St, Apt 4"
                    autoComplete="street-address"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="col-span-2 flex flex-col gap-1.5">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={form.city}
                      onChange={e => set('city', e.target.value)}
                      autoComplete="address-level2"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      value={form.state}
                      onChange={e => set('state', e.target.value)}
                      maxLength={2}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="zip_code">ZIP</Label>
                    <Input
                      id="zip_code"
                      value={form.zip_code}
                      onChange={e => set('zip_code', e.target.value)}
                      maxLength={10}
                      autoComplete="postal-code"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {error && <p className="text-destructive text-sm mb-4">{error}</p>}

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? 'Saving…' : 'Continue to my checklist →'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}

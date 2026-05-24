import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { CheckCircle, FileText, Clock, AlertTriangle } from 'lucide-react'

const AGENCIES = [
  'Social Security Administration (SS-5)',
  'California DMV (DL 44)',
  'U.S. Passport',
  'Voter Registration',
  'Employer / HR',
  'Banks & Credit Cards',
  'USPS',
  'Insurance',
]

export default function LandingPage() {
  return (
    <main className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="border-b px-6 py-4 flex items-center justify-between">
        <span className="font-bold text-xl tracking-tight">NameShift</span>
        <div className="flex gap-3">
          <Button variant="ghost" asChild><Link to="/login">Log in</Link></Button>
          <Button asChild><Link to="/signup">Start my name change</Link></Button>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20 gap-6 max-w-3xl mx-auto">
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted px-3 py-1 rounded-full">
          <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
          California only · Marriage name changes only
        </div>
        <h1 className="text-5xl font-bold tracking-tight leading-tight">
          Changing your name is a
          <span className="text-primary"> bureaucratic nightmare.</span>
          <br />We handle the paperwork.
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl">
          Most people spend 10+ hours hunting down forms, figuring out the right order,
          and making avoidable mistakes. NameShift gives you a personalized checklist and
          pre-filled government forms — ready in 2 minutes.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button size="lg" asChild>
            <Link to="/signup">Start my name change</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to="/login">Log in</Link>
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">One-time payment · No subscription · Takes 2 minutes to set up</p>
      </section>

      {/* Pain section */}
      <section className="bg-muted/50 border-y px-6 py-16">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-10">The process is a mess — on purpose, it feels like</h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { icon: AlertTriangle, title: 'The order matters', desc: 'SSA must be done before the DMV. Most people get this wrong and have to make two trips.' },
              { icon: Clock, title: '8+ agencies to contact', desc: 'Each one has different forms, different requirements, different wait times.' },
              { icon: FileText, title: 'Forms with the same info, over and over', desc: 'Your name, old name, date of marriage, county — you write it 9 times across 9 agencies.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex flex-col gap-3 p-5 bg-background rounded-lg border">
                <Icon className="w-6 h-6 text-destructive" />
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 py-16 max-w-4xl mx-auto w-full">
        <h2 className="text-2xl font-bold text-center mb-10">How NameShift works</h2>
        <div className="grid sm:grid-cols-3 gap-8">
          {[
            { step: '1', title: 'Enter your details', desc: 'Old name, new name, date of marriage, county. Takes about 60 seconds.' },
            { step: '2', title: 'Get your checklist', desc: 'All 9 agencies, in the correct order, with links to everything you need.' },
            { step: '3', title: 'Download pre-filled forms', desc: 'SS-5, DMV DL 44, Voter Registration — filled in with your data and ready to use.' },
          ].map(({ step, title, desc }) => (
            <div key={step} className="flex flex-col gap-3">
              <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg">
                {step}
              </div>
              <h3 className="font-semibold">{title}</h3>
              <p className="text-muted-foreground text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Agency list (preview) */}
      <section className="bg-muted/50 border-y px-6 py-16">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-2">Every agency you need to contact</h2>
          <p className="text-center text-muted-foreground mb-8">In the right order — with pre-filled forms for the ones that matter most.</p>
          <div className="flex flex-col gap-2">
            {AGENCIES.map((name, i) => (
              <div key={name} className="flex items-center gap-3 bg-background px-4 py-3 rounded-lg border">
                <span className="w-6 h-6 rounded-full bg-muted text-muted-foreground text-xs flex items-center justify-center font-medium flex-shrink-0">
                  {i + 1}
                </span>
                <span className="text-sm font-medium">{name}</span>
                {i === 0 && (
                  <span className="ml-auto text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">Do first</span>
                )}
                {i > 0 && (
                  <CheckCircle className="ml-auto w-4 h-4 text-muted-foreground/40" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20 text-center max-w-xl mx-auto">
        <h2 className="text-2xl font-bold mb-3">Stop putting it off.</h2>
        <p className="text-muted-foreground mb-6">
          Your name change takes weeks because of government processing times —
          not because the paperwork has to be hard. Let&apos;s get the paperwork done today.
        </p>
        <Button size="lg" asChild>
          <Link to="/signup">Start my name change</Link>
        </Button>
        <p className="text-sm text-muted-foreground mt-3">Free to set up · $29 to unlock your forms</p>
      </section>

      <footer className="border-t px-6 py-6 text-center text-xs text-muted-foreground">
        NameShift is not affiliated with the SSA, California DMV, or any government agency.
        · California marriage name changes only.
      </footer>
    </main>
  )
}

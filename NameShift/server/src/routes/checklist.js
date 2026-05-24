import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { supabase } from '../services/supabase.js'

const router = Router()

export const AGENCIES = [
  {
    id: 'ssa',
    name: 'Social Security Administration',
    form: 'SS-5',
    note: 'Do this first — your new SSA card is required by the DMV',
    formId: 'ss5',
    formIdFilled: 'ss5-filled',  // official PDF overlay (requires ss-5-official.pdf in server/assets/)
    priority: true,
    url: 'https://www.ssa.gov/locator',
    urlLabel: 'Find SSA office',
    inPerson: true,
  },
  {
    id: 'dmv',
    name: 'California DMV',
    form: 'DL 44',
    note: 'In-person required — bring your updated SSA card',
    formId: 'dl44',
    url: 'https://www.dmv.ca.gov/portal/appointments/',
    urlLabel: 'Book DMV appointment',
    inPerson: true,
  },
  {
    id: 'passport',
    name: 'U.S. Passport',
    form: 'DS-5504 or DS-82',
    note: 'DS-5504 if issued within 1 year · DS-82 if older',
    formId: null,
    url: 'https://travel.state.gov/content/travel/en/passports/need-passport/update-my-name.html',
    urlLabel: 'Passport name change info',
    inPerson: false,
  },
  {
    id: 'voter',
    name: 'Voter Registration',
    form: 'Online update',
    note: 'Takes 5 minutes — do this after your DMV update',
    formId: 'voter',
    url: 'https://registertovote.ca.gov',
    urlLabel: 'Update registration',
    inPerson: false,
  },
  {
    id: 'employer',
    name: 'Employer / HR',
    form: 'Varies by employer',
    note: 'Contact your HR department — no standard form',
    formId: null,
    url: null,
    inPerson: false,
  },
  {
    id: 'bank',
    name: 'Financial Institutions',
    form: 'Varies',
    note: 'Bank, credit cards, investment accounts, loans',
    formId: null,
    url: null,
    inPerson: false,
  },
  {
    id: 'usps',
    name: 'USPS',
    form: 'Change of address',
    note: 'Only needed if your mailing name changes',
    formId: null,
    url: 'https://moversguide.usps.com',
    urlLabel: 'USPS change of address',
    inPerson: false,
  },
  {
    id: 'insurance',
    name: 'Insurance',
    form: 'Varies by provider',
    note: 'Health, auto, home, and life insurance',
    formId: null,
    url: null,
    inPerson: false,
  },
  {
    id: 'other',
    name: 'Other Accounts',
    form: '—',
    note: 'Utilities, subscriptions, professional licenses',
    formId: null,
    url: null,
    inPerson: false,
  },
]

// GET /api/checklist — return agencies + user's completion status
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { data: progress } = await supabase
      .from('checklist_progress')
      .select('agency_id, completed, completed_at')
      .eq('user_id', req.user.id)

    const progressMap = Object.fromEntries((progress || []).map(p => [p.agency_id, p]))

    const checklist = AGENCIES.map(agency => ({
      ...agency,
      completed: progressMap[agency.id]?.completed || false,
      completed_at: progressMap[agency.id]?.completed_at || null,
    }))

    res.json({ checklist })
  } catch (err) {
    next(err)
  }
})

// PATCH /api/checklist/:agencyId — toggle completion
router.patch('/:agencyId', requireAuth, async (req, res, next) => {
  try {
    const { agencyId } = req.params
    const { completed } = req.body

    await supabase
      .from('checklist_progress')
      .upsert({
        user_id: req.user.id,
        agency_id: agencyId,
        completed,
        completed_at: completed ? new Date().toISOString() : null,
      }, { onConflict: 'user_id,agency_id' })

    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

export default router

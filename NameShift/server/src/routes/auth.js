import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { supabase } from '../services/supabase.js'

const router = Router()

// GET /api/auth/me — return user profile + cert + payment status
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const [{ data: cert }, { data: payment }] = await Promise.all([
      supabase.from('certificates').select('*').eq('user_id', req.user.id).maybeSingle(),
      supabase.from('payments').select('status').eq('user_id', req.user.id).maybeSingle(),
    ])

    res.json({
      user: { id: req.user.id, email: req.user.email },
      hasCertificate: !!cert,
      hasPaid: payment?.status === 'paid',
    })
  } catch (err) {
    next(err)
  }
})

// POST /api/auth/certificate — save or update certificate data
router.post('/certificate', requireAuth, async (req, res, next) => {
  try {
    const {
      // Core name fields (required)
      old_first_name, old_middle_name, old_last_name,
      new_first_name, new_middle_name, new_last_name,
      marriage_date, county,
      // Personal detail fields (optional — used to pre-fill SS-5)
      date_of_birth, current_ssn,
      phone, street_address, city, state, zip_code,
    } = req.body

    if (!old_first_name || !old_last_name || !new_first_name || !new_last_name || !marriage_date || !county) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    const { data, error } = await supabase
      .from('certificates')
      .upsert({
        user_id: req.user.id,
        old_first_name, old_middle_name, old_last_name,
        new_first_name, new_middle_name, new_last_name,
        marriage_date, county,
        // Optional fields — include only if provided so we don't overwrite with null
        ...(date_of_birth   !== undefined && { date_of_birth }),
        ...(current_ssn     !== undefined && { current_ssn }),
        ...(phone           !== undefined && { phone }),
        ...(street_address  !== undefined && { street_address }),
        ...(city            !== undefined && { city }),
        ...(state           !== undefined && { state }),
        ...(zip_code        !== undefined && { zip_code }),
        last_accessed_at: new Date().toISOString(),
      }, { onConflict: 'user_id' })
      .select()
      .single()

    if (error) throw error
    res.json({ certificate: data })
  } catch (err) {
    next(err)
  }
})

export default router

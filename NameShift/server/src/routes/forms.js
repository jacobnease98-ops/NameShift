import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { supabase } from '../services/supabase.js'
import { FORM_GENERATORS } from '../services/pdfGenerator.js'

const router = Router()

// GET /api/forms/:formId — generate and return a pre-filled PDF
router.get('/:formId', requireAuth, async (req, res, next) => {
  try {
    const { formId } = req.params

    // Check payment
    const { data: payment } = await supabase
      .from('payments')
      .select('status')
      .eq('user_id', req.user.id)
      .eq('status', 'paid')
      .maybeSingle()

    if (!payment) {
      return res.status(402).json({ error: 'Payment required' })
    }

    // Get generator
    const generator = FORM_GENERATORS[formId]
    if (!generator) {
      return res.status(404).json({ error: 'Unknown form' })
    }

    // Get certificate data
    const { data: cert, error: certError } = await supabase
      .from('certificates')
      .select('*')
      .eq('user_id', req.user.id)
      .maybeSingle()

    if (certError || !cert) {
      return res.status(404).json({ error: 'Certificate data not found. Please complete your profile first.' })
    }

    // Update last accessed
    await supabase
      .from('certificates')
      .update({ last_accessed_at: new Date().toISOString() })
      .eq('user_id', req.user.id)

    // Generate PDF
    const pdfBytes = await generator.fn(cert)

    const filename = `nameshift-${formId}-${cert.new_last_name.toLowerCase()}.pdf`
    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
    res.send(Buffer.from(pdfBytes))
  } catch (err) {
    next(err)
  }
})

export default router

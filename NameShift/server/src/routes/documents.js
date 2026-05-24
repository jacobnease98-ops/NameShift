import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { supabase } from '../services/supabase.js'

const router = Router()

// GET /api/documents — list vault documents
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })

    if (error) throw error
    res.json({ documents: data || [] })
  } catch (err) {
    next(err)
  }
})

// DELETE /api/documents/:id — delete a document from vault + storage
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const { data: doc } = await supabase
      .from('documents')
      .select('storage_path, user_id')
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .maybeSingle()

    if (!doc) return res.status(404).json({ error: 'Document not found' })

    if (doc.storage_path) {
      await supabase.storage.from('documents').remove([doc.storage_path])
    }

    await supabase.from('documents').delete().eq('id', req.params.id)
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

export default router

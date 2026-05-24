import { Router } from 'express'
import multer from 'multer'
import { requireAuth } from '../middleware/auth.js'
import { supabase } from '../services/supabase.js'

const router = Router()

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.mimetype.startsWith('image/')) {
      cb(null, true)
    } else {
      cb(new Error('Only PDF or image files are accepted'))
    }
  },
})

// POST /api/upload — store marriage certificate in Supabase Storage
router.post('/', requireAuth, upload.single('certificate'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' })

    const ext = req.file.mimetype === 'application/pdf' ? 'pdf' : 'jpg'
    const path = `${req.user.id}/certificate.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('certificates')
      .upload(path, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: true,
      })

    if (uploadError) throw uploadError

    // Update storage_path on the certificate record
    await supabase
      .from('certificates')
      .update({ storage_path: path, last_accessed_at: new Date().toISOString() })
      .eq('user_id', req.user.id)

    res.json({ path })
  } catch (err) {
    next(err)
  }
})

export default router

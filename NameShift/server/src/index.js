import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'

import authRoutes from './routes/auth.js'
import uploadRoutes from './routes/upload.js'
import checklistRoutes from './routes/checklist.js'
import formsRoutes from './routes/forms.js'
import paymentRoutes from './routes/payment.js'
import documentsRoutes from './routes/documents.js'

const app = express()
const PORT = process.env.PORT || 3001

app.use(helmet())
app.use(morgan('dev'))
const allowedOrigins = [
  'http://localhost:5173',
  ...(process.env.CLIENT_URL ? [process.env.CLIENT_URL] : []),
]
app.use(cors({
  origin: (origin, cb) => {
    // Allow server-to-server calls (origin === undefined) and listed origins
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true)
    cb(new Error(`CORS: ${origin} not allowed`))
  },
  credentials: true,
}))

// Raw body for Stripe webhook — must come before express.json()
app.use('/api/payment/webhook', express.raw({ type: 'application/json' }))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use('/api/auth', authRoutes)
app.use('/api/upload', uploadRoutes)
app.use('/api/checklist', checklistRoutes)
app.use('/api/forms', formsRoutes)
app.use('/api/payment', paymentRoutes)
app.use('/api/documents', documentsRoutes)

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' })
})

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))

import { Router } from 'express'
import Stripe from 'stripe'
import { requireAuth } from '../middleware/auth.js'
import { supabase } from '../services/supabase.js'

const router = Router()

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null

const PRICE_CENTS = 2900 // $29.00

// POST /api/payment/create-checkout-session
router.post('/create-checkout-session', requireAuth, async (req, res, next) => {
  try {
    if (!stripe) {
      return res.status(503).json({ error: 'Payment system not configured' })
    }

    // Check if already paid
    const { data: existing } = await supabase
      .from('payments')
      .select('status')
      .eq('user_id', req.user.id)
      .eq('status', 'paid')
      .maybeSingle()

    if (existing) {
      return res.json({ alreadyPaid: true })
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      customer_email: req.user.email,
      line_items: [{
        price_data: {
          currency: 'usd',
          unit_amount: PRICE_CENTS,
          product_data: {
            name: 'NameShift — California Name Change Package',
            description: 'Pre-filled government forms + step-by-step checklist for your California marriage name change',
          },
        },
        quantity: 1,
      }],
      metadata: { user_id: req.user.id },
      success_url: `${process.env.CLIENT_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/checklist`,
    })

    // Record pending payment
    await supabase
      .from('payments')
      .upsert({ user_id: req.user.id, stripe_session_id: session.id, status: 'pending', amount_cents: PRICE_CENTS }, { onConflict: 'user_id' })

    res.json({ url: session.url })
  } catch (err) {
    next(err)
  }
})

// GET /api/payment/status
router.get('/status', requireAuth, async (req, res, next) => {
  try {
    const { data } = await supabase
      .from('payments')
      .select('status, created_at')
      .eq('user_id', req.user.id)
      .maybeSingle()

    res.json({ paid: data?.status === 'paid', status: data?.status || 'none' })
  } catch (err) {
    next(err)
  }
})

// POST /api/payment/webhook — Stripe sends events here
router.post('/webhook', async (req, res, next) => {
  try {
    if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) {
      return res.status(200).json({ received: true }) // silently ignore if not configured
    }

    const sig = req.headers['stripe-signature']
    let event

    try {
      event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET)
    } catch (err) {
      return res.status(400).json({ error: `Webhook error: ${err.message}` })
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object
      const userId = session.metadata?.user_id

      if (userId && session.payment_status === 'paid') {
        await supabase
          .from('payments')
          .upsert({
            user_id: userId,
            stripe_session_id: session.id,
            stripe_payment_intent_id: session.payment_intent,
            status: 'paid',
            amount_cents: session.amount_total,
          }, { onConflict: 'user_id' })
      }
    }

    res.json({ received: true })
  } catch (err) {
    next(err)
  }
})

export default router

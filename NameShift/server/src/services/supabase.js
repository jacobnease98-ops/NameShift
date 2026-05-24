import { createClient } from '@supabase/supabase-js'

const url = process.env.SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY

export const isSupabaseConfigured = !!(url && key)

// Use placeholder values so the module loads even without env vars.
// Actual DB calls will fail at runtime — the warning below makes that visible.
if (!isSupabaseConfigured) {
  console.warn('⚠️  SUPABASE_SERVICE_ROLE_KEY not set — add it to server/.env')
}

export const supabase = createClient(
  url || 'https://placeholder.supabase.co',
  key || 'placeholder-service-role-key',
  { auth: { persistSession: false } }
)

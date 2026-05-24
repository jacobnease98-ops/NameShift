import axios from 'axios'
import { supabase } from './supabase'

// In production, VITE_API_URL points to the Railway server (e.g. https://yourapp.railway.app/api).
// In local dev the Vite proxy handles /api → localhost:3001, so no env var is needed.
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' })

api.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`
  }
  return config
})

export default api

import { createClient } from '@supabase/supabase-js'

// The publishable key is meant to be public: what it can do is limited by the
// row-level security rules in the database (see supabase/schema.sql).
const url = import.meta.env.VITE_SUPABASE_URL || 'https://dhwnrqphxbupolnhcste.supabase.co'
const key = import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_QT_OXdEb3C4oQQvEMFftTg_hvDSG2bk'

export const supabase = createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
})

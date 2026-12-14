import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import App from './App.jsx'
import { supabase } from './lib/supabase'

// Email links (sign-up confirmation, password reset) come back as
// "#access_token=...&refresh_token=...". The shop uses "#/" routes, so pick the
// tokens up here, sign in with them, and open the admin.
async function takeAuthFromLink() {
  const hash = window.location.hash
  if (!/access_token=|error_description=/.test(hash)) return
  const params = new URLSearchParams(hash.replace(/^#\/?/, ''))
  const access_token = params.get('access_token')
  const refresh_token = params.get('refresh_token')
  if (access_token && refresh_token) {
    await supabase.auth.setSession({ access_token, refresh_token })
  }
  window.history.replaceState(null, '', window.location.pathname + window.location.search + '#/admin')
}

takeAuthFromLink().finally(() => {
  createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
})

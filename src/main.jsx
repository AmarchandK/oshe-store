import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import App from './App.jsx'
import { startReveal } from './lib/reveal'
import { startRipple } from './lib/ripple'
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

// Fade out the OSHE splash (in index.html) once the shop has drawn its first screen.
function hideSplash() {
  const el = document.getElementById('splash')
  if (!el) return
  const shownFor = performance.now()
  setTimeout(() => {
    el.classList.add('done')
    setTimeout(() => el.remove(), 600)
  }, Math.max(0, 700 - shownFor))
}

takeAuthFromLink().finally(() => {
  createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
  setTimeout(hideSplash, 50)
  startReveal()
  startRipple()
})

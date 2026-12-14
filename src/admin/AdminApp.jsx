import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function AdminApp() {
  const [session, setSession] = useState(undefined)
  const [isAdmin, setIsAdmin] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) { setIsAdmin(null); return }
    supabase.rpc('is_admin').then(({ data }) => setIsAdmin(!!data))
  }, [session])

  if (session === undefined) return <div className="admin-shell"><p className="muted">Loading…</p></div>
  if (!session) return <Login />
  if (isAdmin === null) return <div className="admin-shell"><p className="muted">Checking access…</p></div>
  if (!isAdmin) return (
    <div className="admin-shell narrow">
      <h1>Not an admin yet</h1>
      <p>You are signed in as <b>{session.user.email}</b>, but this email is not on the admin list.</p>
      <p className="muted">Owner: add this email to the <code>admins</code> table in Supabase (see SETUP.md), then reload.</p>
      <button className="btn btn-ghost" onClick={() => supabase.auth.signOut()}>Sign out</button>
    </div>
  )

  return (
    <div className="admin">
      <aside className="admin-side">
        <p className="admin-logo">OSHE <span>admin</span></p>
        <nav>
          <NavLink to="/admin" end>Dashboard</NavLink>
          <NavLink to="/admin/orders">Orders</NavLink>
          <NavLink to="/admin/products">Products</NavLink>
          <NavLink to="/admin/accounts">Accounts</NavLink>
          <NavLink to="/admin/settings">Settings</NavLink>
          <a href={import.meta.env.BASE_URL} target="_blank" rel="noreferrer">View shop ↗</a>
        </nav>
        <button className="link-btn" onClick={() => supabase.auth.signOut()}>Sign out</button>
      </aside>
      <section className="admin-main"><Outlet /></section>
    </div>
  )
}

function Login() {
  const [mode, setMode] = useState('in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault(); setMsg(''); setBusy(true)
    const fn = mode === 'in' ? supabase.auth.signInWithPassword : supabase.auth.signUp
    const options = mode === 'up' ? { emailRedirectTo: window.location.origin + window.location.pathname } : undefined
    const { data, error } = await fn.call(supabase.auth, { email, password, options })
    setBusy(false)
    if (error) setMsg(error.message)
    else if (mode === 'up' && !data.session) setMsg('Account created. Check your email and click the confirmation link, then sign in here.')
  }

  return (
    <div className="admin-shell narrow">
      <form className="checkout" onSubmit={submit}>
        <h1>OSHE admin</h1>
        <div className="chips">
          <button type="button" className={'chip' + (mode === 'in' ? ' on' : '')} onClick={() => setMode('in')}>Sign in</button>
          <button type="button" className={'chip' + (mode === 'up' ? ' on' : '')} onClick={() => setMode('up')}>Create account</button>
        </div>
        <label>Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
        <label>Password<input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} /></label>
        {msg && <p className="error" role="alert">{msg}</p>}
        <button className="btn btn-primary full" disabled={busy}>{busy ? 'Please wait…' : mode === 'in' ? 'Sign in' : 'Create account'}</button>
      </form>
    </div>
  )
}

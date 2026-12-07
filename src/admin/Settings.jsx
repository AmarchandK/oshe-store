import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Settings() {
  const [f, setF] = useState(null)
  const [msg, setMsg] = useState('')
  useEffect(() => { supabase.from('settings').select('*').eq('id', 1).single().then(({ data }) => setF(data)) }, [])
  if (!f) return <p className="muted">Loading…</p>
  const set = (k, num) => (e) => setF({ ...f, [k]: num ? Number(e.target.value) : e.target.value })

  async function save(e) {
    e.preventDefault(); setMsg('')
    const { id, updated_at, ...row } = f
    row.whatsapp_number = row.whatsapp_number.replace(/\D/g, '')
    const { error } = await supabase.from('settings').update(row).eq('id', 1)
    setMsg(error ? error.message : 'Saved. The shop uses these right away.')
  }

  return (
    <form onSubmit={save} className="panel" style={{ maxWidth: 640 }}>
      <h1>Settings</h1>
      <div className="form-grid one">
        <label>WhatsApp number for orders (with country code, e.g. 919876543210)<input required value={f.whatsapp_number} onChange={set('whatsapp_number')} inputMode="tel" /></label>
        <label>UPI ID (used in the payment message)<input value={f.upi_id} onChange={set('upi_id')} placeholder="name@okbank" /></label>
        <div className="two">
          <label>Delivery inside Kerala (₹)<input type="number" min="0" value={f.delivery_kerala} onChange={set('delivery_kerala', true)} /></label>
          <label>Delivery rest of India (₹)<input type="number" min="0" value={f.delivery_india} onChange={set('delivery_india', true)} /></label>
        </div>
        <label>Free delivery above (₹)<input type="number" min="0" value={f.free_above} onChange={set('free_above', true)} /></label>
        <label>Announcement bar (top of the shop; leave empty to hide)<input value={f.announcement || ''} onChange={set('announcement')} /></label>
        <label>Instagram link<input type="url" value={f.instagram || ''} onChange={set('instagram')} placeholder="https://www.instagram.com/yourhandle" /></label>
      </div>
      {msg && <p className="small" role="status">{msg}</p>}
      <button className="btn btn-primary">Save settings</button>
    </form>
  )
}

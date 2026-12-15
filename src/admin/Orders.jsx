import { useEffect, useState } from 'react'
import EmptyState from '../components/Hanger'
import { ThreadLoader } from '../components/Loading'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useStore } from '../lib/store'
import { rupees, waLink, siteUrl } from '../lib/format'

const STATUSES = ['new', 'confirmed', 'paid', 'shipped', 'delivered', 'cancelled']

export default function Orders() {
  const [params, setParams] = useSearchParams()
  const status = params.get('status') || ''
  const [rows, setRows] = useState(null)
  const [open, setOpen] = useState(null)

  async function load() {
    let q = supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(300)
    if (status) q = q.eq('status', status)
    const { data } = await q
    setRows(data || [])
  }
  useEffect(() => { load() }, [status])

  return (
    <div>
      <div className="admin-head"><h1>Orders</h1></div>
      <div className="chips">
        <button className={'chip' + (!status ? ' on' : '')} onClick={() => setParams({})}>All</button>
        {STATUSES.map((s) => <button key={s} className={'chip' + (status === s ? ' on' : '')} onClick={() => setParams({ status: s })}>{s}</button>)}
      </div>
      {!rows ? <ThreadLoader label="Loading orders" /> : rows.length === 0 ? <EmptyState small title="No orders here yet" text="When customers order on the website, they appear here." /> : (
        <div className="order-list">
          {rows.map((o) => (
            <div key={o.id} className="panel order">
              <button className="order-row" onClick={() => setOpen(open === o.id ? null : o.id)} aria-expanded={open === o.id}>
                <b>#{o.order_no}</b>
                <span>{o.customer_name}</span>
                <span className="muted small">{new Date(o.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                <span>{o.items.length} saree{o.items.length > 1 ? 's' : ''}</span>
                <b>{rupees(o.total)}</b>
                <span className={'pill s-' + o.status}>{o.status}</span>
              </button>
              {open === o.id && <OrderDetail o={o} onSaved={load} />}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function OrderDetail({ o, onSaved }) {
  const { settings } = useStore()
  const [f, setF] = useState({ status: o.status, payment_ref: o.payment_ref || '', tracking: o.tracking || '', notes: o.notes || '' })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  async function save() {
    setBusy(true); setMsg('')
    const { error } = await supabase.from('orders').update(f).eq('id', o.id)
    setBusy(false)
    if (error) setMsg(error.message); else { setMsg('Saved'); onSaved() }
  }

  const first = o.customer_name.split(' ')[0]
  const payUrl = `${siteUrl()}#/pay/${o.pay_token}`
  const items = o.items.map((i) => `• ${i.code} – ${i.name} × ${i.qty}`).join('\n')
  const templates = {
    'Confirm + payment': `Hi ${first}! 😊 Your OSHE order #${o.order_no} is available:\n${items}\n\nTotal: ${rupees(o.total)} (incl. delivery)\n${settings.upi_id ? `Pay here by GPay / PhonePe / any UPI app:\n${payUrl}` : 'Payment link: '}\nSend a screenshot after paying and we will ship within 1–2 days.`,
    'Payment received': `Thank you ${first}! Payment received for order #${o.order_no}. We will pack and ship within 1–2 days. 🌸`,
    'Shipped': `Hi ${first}, your OSHE order #${o.order_no} is on its way! 🚚\nTracking: ${f.tracking || '[tracking number]'}\nPlease record an unboxing video when it arrives. Hope you love it!`,
    'Sold out': `Hi ${first}, so sorry, ${o.items.filter((i) => !i.in_stock).map((i) => i.code).join(', ') || '[code]'} just sold out. Would you like to see similar colours? We can send options here.`,
    'Ask for photo': `Hi ${first}! Hope you loved your OSHE saree. 💛 Could you send us a photo wearing it? We would love to share it (with your permission).`,
  }

  return (
    <div className="order-detail">
      <div className="admin-cols">
        <div>
          <table className="table"><tbody>
            {o.items.map((i) => <tr key={i.code}><td><b>{i.code}</b></td><td>{i.name}</td><td>× {i.qty}</td><td>{rupees(i.price * i.qty)}</td><td>{i.in_stock ? '' : <span className="error small">was out of stock</span>}</td></tr>)}
            <tr><td colSpan={3}>Delivery</td><td>{o.delivery ? rupees(o.delivery) : 'Free'}</td><td></td></tr>
            <tr><td colSpan={3}><b>Total</b></td><td><b>{rupees(o.total)}</b></td><td></td></tr>
          </tbody></table>
          <p className="small"><b>Phone:</b> <a href={waLink(o.phone.length === 10 ? '91' + o.phone : o.phone, `Hi ${first}!`)} target="_blank" rel="noreferrer" className="link">{o.phone}</a></p>
          <p className="small"><b>Address:</b> {[o.address, o.city, o.state, o.pincode].filter(Boolean).join(', ') || '—'}</p>
          <p className="small muted">Stock is taken off automatically when you mark the order confirmed, paid or shipped, and put back if cancelled.</p>
        </div>
        <div className="form-grid one">
          <label>Status<select value={f.status} onChange={set('status')}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
          <label>Payment reference (UPI / Razorpay)<input value={f.payment_ref} onChange={set('payment_ref')} /></label>
          <label>Courier tracking<input value={f.tracking} onChange={set('tracking')} /></label>
          <label>Notes<textarea rows={2} value={f.notes} onChange={set('notes')} /></label>
          <div className="row-gap"><button className="btn btn-primary" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>{msg && <span className="small">{msg}</span>}</div>
        </div>
      </div>
      <p className="small" style={{ marginTop: 12 }}><b>Message the customer on WhatsApp:</b></p>
      <div className="row-gap wrap">
        {Object.entries(templates).map(([label, text]) => (
          <a key={label} className="btn btn-wa small" target="_blank" rel="noreferrer" href={waLink(o.phone.replace(/\D/g, '').length === 10 ? '91' + o.phone.replace(/\D/g, '') : o.phone, text)}>{label}</a>
        ))}
      </div>
      <p className="small" style={{ marginTop: 12 }}>
        <b>Payment page:</b> <a className="link" href={payUrl} target="_blank" rel="noreferrer">open</a>
        {' · '}<button type="button" className="link" style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer' }} onClick={() => navigator.clipboard?.writeText(payUrl)}>copy link</button>
      </p>
    </div>
  )
}

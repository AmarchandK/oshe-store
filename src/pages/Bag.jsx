import { useState } from 'react'
import EmptyState from '../components/Hanger'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useStore } from '../lib/store'
import { imageUrl, rupees, STATES, waLink } from '../lib/format'
import { WhatsAppIcon } from '../components/Icons'

export default function Bag() {
  const { bag, setQty, remove, clear, deliveryFor, settings, freeDelivery } = useStore()
  const [form, setForm] = useState({ name: '', phone: '', state: 'Kerala', city: '', pincode: '', address: '' })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [done, setDone] = useState(null)

  const subtotal = bag.reduce((s, i) => s + i.price * i.qty, 0)
  const delivery = deliveryFor(form.state, subtotal)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setErr('')
    if (!settings.whatsapp_number) { setErr('Ordering opens soon: our WhatsApp number is being set up.'); return }
    setBusy(true)
    const { data, error } = await supabase.rpc('place_order', {
      p_name: form.name, p_phone: form.phone, p_city: form.city, p_state: form.state,
      p_pincode: form.pincode, p_address: form.address,
      p_items: bag.map((i) => ({ code: i.code, qty: i.qty })),
    })
    setBusy(false)
    if (error) { setErr(error.message.replace(/^.*?: /, '')); return }
    const o = data[0]
    const lines = bag.map((i, n) => `${n + 1}. ${i.code} – ${i.name} × ${i.qty} – ${rupees(i.price * i.qty)}`).join('\n')
    const text =
`Hi OSHE! I'd like to order 🛍️
Order #${o.order_no}

${lines}

Subtotal: ${rupees(o.subtotal)}
Delivery: ${o.delivery ? rupees(o.delivery) : 'Free'}
Total: ${rupees(o.total)}

Name: ${form.name}
Phone: ${form.phone}
Address: ${[form.address, form.city, form.state, form.pincode].filter(Boolean).join(', ')}

Please confirm availability and send the payment details.`
    const link = waLink(settings.whatsapp_number, text)
    setDone({ ...o, link })
    clear()
    window.location.href = link
  }

  if (done) return (
    <div className="wrap section narrow center">
      <h1 className="page-title">Order #{done.order_no} is ready</h1>
      <p className="lead">WhatsApp should open with your order. Press <b>send</b> there and we’ll confirm stock and payment.</p>
      <a className="btn btn-wa" href={done.link}><WhatsAppIcon /> Open WhatsApp again</a>
      <p className="muted small" style={{ marginTop: 16 }}>Total {rupees(done.total)} · you pay only after we confirm.</p>
      <p><Link to="/shop" className="link">Continue shopping</Link></p>
    </div>
  )

  if (!bag.length) return (
    <div className="wrap section narrow center">
      <EmptyState title="Your bag is empty" text="This hanger is waiting for a saree. Find one you love and it will wait here." action="Shop sarees" />
    </div>
  )

  return (
    <div className="wrap section bag">
      <div>
        <h1 className="page-title">Your bag</h1>
        <ul className="bag-list">
          {bag.map((i) => (
            <li key={i.code}>
              <img src={imageUrl(i.image)} alt="" />
              <div className="bag-info">
                <Link to={`/saree/${encodeURIComponent(i.code)}`} className="bag-name">{i.name}</Link>
                <p className="muted small">Code {i.code} · {rupees(i.price)}</p>
                <p className="bag-line bag-line-inline">{rupees(i.price * i.qty)}</p>
                <div className="qty">
                  <button aria-label={`Fewer ${i.code}`} onClick={() => setQty(i.code, i.qty - 1)}>−</button>
                  <span aria-live="polite">{i.qty}</span>
                  <button aria-label={`More ${i.code}`} onClick={() => setQty(i.code, i.qty + 1)}>+</button>
                  <button className="link-btn" onClick={() => remove(i.code)}>Remove</button>
                </div>
              </div>
              <p className="bag-line">{rupees(i.price * i.qty)}</p>
            </li>
          ))}
        </ul>
      </div>
      <form className="checkout" onSubmit={submit}>
        <h2>Send order on WhatsApp</h2>
        <p className="muted small">No payment now. We confirm stock first, then send a UPI / payment link.</p>
        <label>Your name<input required minLength={2} maxLength={80} value={form.name} onChange={set('name')} autoComplete="name" /></label>
        <label>WhatsApp number<input required type="tel" inputMode="tel" pattern="[0-9+ \-]{8,16}" value={form.phone} onChange={set('phone')} autoComplete="tel" placeholder="98xxxxxxxx" /></label>
        <label>State<select value={form.state} onChange={set('state')}>{STATES.map((s) => <option key={s}>{s}</option>)}</select></label>
        <div className="two">
          <label>City / town<input value={form.city} onChange={set('city')} maxLength={60} autoComplete="address-level2" /></label>
          <label>PIN code<input value={form.pincode} onChange={set('pincode')} inputMode="numeric" maxLength={6} autoComplete="postal-code" /></label>
        </div>
        <label>Address <span className="muted small">(optional now)</span><textarea rows={2} maxLength={400} value={form.address} onChange={set('address')} autoComplete="street-address" /></label>
        <div className="totals">
          <p><span>Subtotal</span><span>{rupees(subtotal)}</span></p>
          <p><span>{freeDelivery ? 'Delivery (all India)' : `Delivery (${/^kerala/i.test(form.state) ? 'Kerala' : 'India'})`}</span><span>{delivery ? rupees(delivery) : 'Free'}</span></p>
          {!freeDelivery && subtotal < settings.free_above && <p className="muted small">Add {rupees(settings.free_above - subtotal)} more for free delivery.</p>}
          <p className="grand"><span>Total</span><span>{rupees(subtotal + delivery)}</span></p>
        </div>
        {err && <p className="error" role="alert">{err}</p>}
        <button className="btn btn-wa full" disabled={busy}><WhatsAppIcon /> {busy ? 'Saving your order…' : 'Send order on WhatsApp'}</button>
        <p className="muted small">By ordering you agree to our <Link to="/terms" className="link">terms</Link> and <Link to="/returns" className="link">exchange policy</Link>.</p>
      </form>
    </div>
  )
}

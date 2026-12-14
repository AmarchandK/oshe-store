import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import QRCode from 'qrcode'
import { supabase } from '../lib/supabase'
import { useStore } from '../lib/store'
import { rupees, waLink } from '../lib/format'

const PAID = ['paid', 'shipped', 'delivered']
const isPhone = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)

export function upiLink(upiId, amount, orderNo) {
  const p = new URLSearchParams({ pa: upiId, pn: 'OSHE', am: Number(amount).toFixed(2), cu: 'INR', tn: `OSHE order ${orderNo}` })
  return `upi://pay?${p.toString().replace(/\+/g, '%20')}`
}

export default function Pay() {
  const { token } = useParams()
  const { settings } = useStore()
  const [o, setO] = useState(undefined)
  const [qr, setQr] = useState('')
  const [copied, setCopied] = useState('')

  useEffect(() => {
    if (!/^[0-9a-f-]{36}$/i.test(token || '')) { setO(null); return }
    supabase.rpc('order_payment', { p_token: token }).then(({ data }) => setO(data?.[0] || null))
  }, [token])

  const link = o && settings.upi_id ? upiLink(settings.upi_id, o.total, o.order_no) : ''
  useEffect(() => {
    if (link) QRCode.toDataURL(link, { width: 480, margin: 1, color: { dark: '#14110F', light: '#FFFFFF' } }).then(setQr)
  }, [link])

  function copy(text, what) {
    navigator.clipboard?.writeText(text).then(() => { setCopied(what); setTimeout(() => setCopied(''), 2000) })
  }

  if (o === undefined) return <div className="wrap section narrow"><p className="muted">Loading your order…</p></div>
  if (o === null) return (
    <div className="wrap section narrow prose">
      <h1 className="page-title">Payment link not found</h1>
      <p>This link may be incomplete. Please use the link we sent you on WhatsApp, or message us.</p>
      {settings.whatsapp_number && <p><a className="btn btn-wa" href={waLink(settings.whatsapp_number, 'Hi OSHE! My payment link is not opening.')}>Message us on WhatsApp</a></p>}
    </div>
  )

  const paidMsg = `Hi OSHE! I have paid ${rupees(o.total)} for order #${o.order_no}. Sending the payment screenshot here.`

  return (
    <div className="wrap section narrow pay">
      <p className="eyebrow">Order #{o.order_no}</p>
      <h1 className="page-title">{PAID.includes(o.status) ? `Thank you, ${o.first_name}!` : `Pay for your order, ${o.first_name}`}</h1>

      <div className="pay-summary">
        {o.items.map((i) => <div key={i.code} className="pay-row"><span><b>{i.code}</b> · {i.name}{i.qty > 1 ? ` × ${i.qty}` : ''}</span></div>)}
        <div className="pay-row muted"><span>Sarees</span><span>{rupees(o.subtotal)}</span></div>
        <div className="pay-row muted"><span>Delivery</span><span>{Number(o.delivery) ? rupees(o.delivery) : 'Free'}</span></div>
        <div className="pay-row pay-total"><span>Total to pay</span><span>{rupees(o.total)}</span></div>
      </div>

      {PAID.includes(o.status) ? (
        <p className="pay-note ok">We have received your payment. {o.status === 'shipped' ? 'Your saree is on its way. Tracking is on WhatsApp.' : o.status === 'delivered' ? 'Hope you love your saree!' : 'We will ship within 1–2 days and send tracking on WhatsApp.'}</p>
      ) : o.status === 'cancelled' ? (
        <p className="pay-note">This order was cancelled. Please message us if you still want it.</p>
      ) : !settings.upi_id ? (
        <p className="pay-note">Payment details are being set up. We will send them on WhatsApp shortly.</p>
      ) : (
        <>
          {isPhone() && <a className="btn btn-primary btn-block" href={link}>Pay {rupees(o.total)} with UPI app</a>}
          <p className="small muted pay-apps">Opens GPay, PhonePe, Paytm or any UPI app with the amount filled in.</p>

          <div className="pay-qr">
            {qr && <img src={qr} alt={`UPI QR code to pay ${rupees(o.total)} to OSHE`} width="240" height="240" />}
            <p className="small">{isPhone() ? 'Or scan this QR from another phone' : 'Scan with any UPI app to pay'}</p>
          </div>

          <div className="pay-copy">
            <div><span className="small muted">UPI ID</span><b>{settings.upi_id}</b></div>
            <button type="button" className="btn btn-ghost" onClick={() => copy(settings.upi_id, 'id')}>{copied === 'id' ? 'Copied' : 'Copy'}</button>
          </div>
          <div className="pay-copy">
            <div><span className="small muted">Amount</span><b>{rupees(o.total)}</b></div>
            <button type="button" className="btn btn-ghost" onClick={() => copy(String(o.total), 'amt')}>{copied === 'amt' ? 'Copied' : 'Copy'}</button>
          </div>

          <h2 className="pay-h">After paying</h2>
          <p>Send us the payment screenshot on WhatsApp. We ship within 1–2 days.</p>
          {settings.whatsapp_number && <a className="btn btn-wa btn-block" href={waLink(settings.whatsapp_number, paidMsg)} target="_blank" rel="noreferrer">I have paid: send screenshot</a>}
        </>
      )}
      <p className="small muted" style={{ marginTop: 24 }}>Questions? See our <Link className="link" to="/shipping">shipping</Link> and <Link className="link" to="/returns">exchange &amp; returns</Link> policies, or <Link className="link" to="/contact">contact us</Link>.</p>
    </div>
  )
}

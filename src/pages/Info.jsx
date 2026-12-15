import { Link } from 'react-router-dom'
import EmptyState from '../components/Hanger'
import { useStore } from '../lib/store'
import { rupees, waLink } from '../lib/format'

function Page({ title, children }) {
  return <div className="wrap section narrow prose"><h1 className="page-title">{title}</h1>{children}</div>
}

export function About() {
  return (
    <Page title="About OSHE">
      <p>OSHE is a small Kerala saree brand run by a husband and wife. We pick handloom and heritage sarees — Kanji cotton, Chettinad, Narayanpet, Velthari and tissue silk — that you can wear to the office, the temple and every function in between.</p>
      <p>Our name and our promise is in our tagline: <em>Drape Confidence.</em></p>
      <p><Link to="/shop" className="link">See the collection →</Link></p>
    </Page>
  )
}

export function HowToOrder() {
  const { settings } = useStore()
  return (
    <Page title="How to order">
      <ol>
        <li><b>Choose your saree.</b> Every saree has a code (for example MEERA). Add it to your bag.</li>
        <li><b>Fill your name and WhatsApp number</b> in the bag and press “Send order on WhatsApp”.</li>
        <li><b>WhatsApp opens with your full order.</b> Press send.</li>
        <li><b>We confirm stock</b> and send you a UPI ID or a secure payment link.</li>
        <li><b>We ship within 1–2 days</b> and send tracking on WhatsApp.</li>
      </ol>
      <p>Saw a saree in our reels? Just message us the code.</p>
      {settings.whatsapp_number && <p><a className="btn btn-wa" href={waLink(settings.whatsapp_number, 'Hi OSHE! I would like to order.')} target="_blank" rel="noreferrer">Chat on WhatsApp</a></p>}
    </Page>
  )
}

export function Shipping() {
  const { settings, freeDelivery } = useStore()
  return (
    <Page title="Shipping policy">
      <ul>
        <li>We pack and ship within 1–2 working days of payment.</li>
        <li>Delivery usually takes 3–7 days depending on your location.</li>
        <li>{freeDelivery ? <><b>Free shipping all over India</b> on every order. No delivery charge is added at checkout.</> : <>Delivery charge: {rupees(settings.delivery_kerala)} within Kerala, {rupees(settings.delivery_india)} for the rest of India. Free on orders above {rupees(settings.free_above)}.</>}</li>
        <li>Tracking details are shared on WhatsApp once the parcel is booked.</li>
        <li>For delivery outside India, message us on WhatsApp for a quote.</li>
      </ul>
    </Page>
  )
}

export function Returns() {
  return (
    <Page title="Exchange & returns">
      <ul>
        <li><b>Damaged or wrong saree:</b> we exchange it free. Please record a full, uncut unboxing video and message us within 48 hours of delivery.</li>
        <li><b>Other returns:</b> accepted within 7 days if the saree is unused, unwashed and with its tag. Return shipping is paid by the customer.</li>
        <li>Once we receive and check the saree, we refund to your original payment method or give store credit, within 5–7 working days.</li>
        <li>Handloom sarees can have small weaving irregularities and slight colour differences from photos. These are part of the craft and not defects.</li>
      </ul>
    </Page>
  )
}

export function Privacy() {
  return (
    <Page title="Privacy policy">
      <p>When you place an order we collect your name, WhatsApp number and delivery address. We use them only to confirm, ship and support your order.</p>
      <p>We do not sell or share your details with anyone except the courier that delivers your parcel and the payment provider that processes your payment.</p>
      <p>Payments are handled by the payment provider; we never see or store your card or bank details.</p>
      <p>To have your details deleted, message us on WhatsApp.</p>
    </Page>
  )
}

export function Terms() {
  return (
    <Page title="Terms">
      <p>Prices are in Indian rupees and include GST. Any delivery charge is shown in your bag before you order.</p>
      <p>An order is confirmed only after we confirm stock on WhatsApp and receive payment. If a saree sells out before payment, we will tell you and you pay nothing.</p>
      <p>Exchange and returns follow our <Link to="/returns" className="link">exchange &amp; returns policy</Link>.</p>
    </Page>
  )
}

export function Contact() {
  const { settings: s } = useStore()
  const phone = s.contact_phone || s.whatsapp_number
  const shownPhone = phone ? '+' + phone.replace(/\D/g, '').replace(/^(91)(\d{5})(\d{5})$/, '$1 $2 $3') : ''
  return (
    <Page title="Contact us">
      <p>We are a small team and we reply to every message ourselves, usually within a few hours.</p>
      <dl className="contact-list">
        {s.contact_name && <><dt>Business</dt><dd>OSHE{` (owned by ${s.contact_name})`}</dd></>}
        {phone && <><dt>Phone &amp; WhatsApp</dt><dd><a className="link" href={`tel:+${phone.replace(/\D/g, '')}`}>{shownPhone}</a></dd></>}
        {s.contact_email && <><dt>Email</dt><dd><a className="link" href={`mailto:${s.contact_email}`}>{s.contact_email}</a></dd></>}
        {s.business_address && <><dt>Address</dt><dd style={{ whiteSpace: 'pre-line' }}>{s.business_address}</dd></>}
        {s.business_hours && <><dt>Hours</dt><dd>{s.business_hours}</dd></>}
        {s.instagram && <><dt>Instagram</dt><dd><a className="link" href={s.instagram} target="_blank" rel="noreferrer">{s.instagram.replace(/^https?:\/\/(www\.)?/, '').replace(/[?#].*$/, '').replace(/\/$/, '')}</a></dd></>}
      </dl>
      {s.whatsapp_number && <p><a className="btn btn-wa" href={waLink(s.whatsapp_number, 'Hi OSHE! I have a question.')} target="_blank" rel="noreferrer">Chat on WhatsApp</a></p>}
      <p className="small muted">For orders, exchanges and returns, see our <Link to="/shipping" className="link">shipping</Link> and <Link to="/returns" className="link">exchange &amp; returns</Link> policies.</p>
    </Page>
  )
}

export function NotFound() {
  return <div className="wrap section"><EmptyState title="This page is an empty hanger" text="The link may be old or mistyped." action="Go to the home page" to="/" /></div>
}

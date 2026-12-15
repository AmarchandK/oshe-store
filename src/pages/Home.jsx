import { Link } from 'react-router-dom'
import { useProducts, useStore } from '../lib/store'
import ProductCard from '../components/ProductCard'
import { imageUrl, rupees } from '../lib/format'
import { LoomIcon, TruckIcon, ShieldIcon, WhatsAppIcon } from '../components/Icons'

export default function Home() {
  const { products, loading } = useProducts()
  const { settings, freeDelivery } = useStore()
  const featured = products.filter((p) => p.featured).slice(0, 8)
  const fabrics = [...new Set(products.map((p) => p.fabric))].map((f) => {
    const list = products.filter((p) => p.fabric === f)
    return { fabric: f, image: list[0]?.images?.[0], from: Math.min(...list.map((p) => p.price)), count: list.length }
  })
  const heroImgs = featured.slice(0, 3)

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Handloom · Kerala</p>
            <h1>Sarees for every day,<br />not just the wedding.</h1>
            <p className="lead">Kanji cotton, Narayanpet and tissue silk, picked one by one. Order in a minute on WhatsApp.</p>
            <div className="hero-cta">
              <Link to="/shop" className="btn btn-primary">Shop the collection</Link>
              <Link to="/how-to-order" className="btn btn-ghost">How ordering works</Link>
            </div>
            <p className="hero-tag"><em>Drape Confidence.</em></p>
          </div>
          <div className="hero-art" aria-hidden="true">
            {heroImgs.map((p, i) => <img key={p.code} className={'hero-img h' + i} src={imageUrl(p.images?.[0])} alt="" />)}
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head"><h2>Shop by fabric</h2></div>
        <div className="fabric-grid">
          {fabrics.map((f) => (
            <Link key={f.fabric} to={`/shop?fabric=${encodeURIComponent(f.fabric)}`} className="fabric-card">
              <img src={imageUrl(f.image)} alt="" loading="lazy" />
              <div><p className="fabric-name">{f.fabric}</p><p className="muted">{f.count} sarees · from {rupees(f.from)}</p></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head"><h2>Loved right now</h2><Link to="/shop" className="link">See all →</Link></div>
        {loading ? <p className="muted">Loading sarees…</p> : (
          <div className="grid">{featured.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        )}
      </section>

      <section className="band">
        <div className="wrap section">
          <div className="section-head"><h2>Order in four steps</h2></div>
          <ol className="steps">
            <li><span>1</span><p><b>Pick your saree</b><br />Add one or more to your bag.</p></li>
            <li><span>2</span><p><b>Send on WhatsApp</b><br />Your order arrives on our WhatsApp, ready to confirm.</p></li>
            <li><span>3</span><p><b>Pay by UPI or link</b><br />We confirm stock and send a secure payment link.</p></li>
            <li><span>4</span><p><b>We ship in 1–2 days</b><br />Tracking comes on WhatsApp.</p></li>
          </ol>
        </div>
      </section>

      <section className="wrap section why">
        <div><LoomIcon /><p><b>Handloom weaves</b><br />Breathable cotton and silk-cotton, made for Kerala weather.</p></div>
        <div><TruckIcon /><p><b>Ships all over India</b><br />{freeDelivery ? 'Free shipping on every order, all over India.' : `Free delivery on orders above ${rupees(settings.free_above)}.`}</p></div>
        <div><ShieldIcon /><p><b>Damage? We exchange</b><br />Free exchange with an unboxing video.</p></div>
        <div><WhatsAppIcon /><p><b>Real people on WhatsApp</b><br />Ask about colour, drape or blouse.</p></div>
      </section>
    </>
  )
}

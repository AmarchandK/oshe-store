import { Link } from 'react-router-dom'
import { useProducts, useStore } from '../lib/store'
import Rail from '../components/Rail'
import { FadeImg } from '../components/Loading'
import { imageUrl, rupees } from '../lib/format'
import { LoomIcon, TruckIcon, ShieldIcon, WhatsAppIcon } from '../components/Icons'

export default function Home() {
  const { products, loading, error, retry } = useProducts()
  const { settings, freeDelivery } = useStore()
  const featured = products.filter((p) => p.featured).slice(0, 8)
  const fabrics = [...new Set(products.map((p) => p.fabric))].map((f) => {
    const list = products.filter((p) => p.fabric === f)
    return { fabric: f, image: list[0]?.images?.[0], from: Math.min(...list.map((p) => p.price)), count: list.length }
  })
  const heroImgs = (featured.length >= 3 ? featured : products).slice(0, 3)
  const newest = [...products].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))).slice(0, 10)

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy" data-reveal>
            <p className="eyebrow">Handloom · Kerala</p>
            <h1>Sarees for every day, <br />not just the wedding.</h1>
            <p className="lead">Kanji cotton, Narayanpet and tissue silk, picked one by one. Order in a minute on WhatsApp.</p>
            <div className="hero-cta">
              <Link to="/shop" className="btn btn-primary">Shop the collection</Link>
              <Link to="/how-to-order" className="btn btn-ghost">How ordering works</Link>
            </div>
            <p className="hero-tag"><em>Drape Confidence.</em></p>
          </div>
          <div className={`hero-art n${heroImgs.length || 3}`} aria-hidden="true">
            {heroImgs.length ? heroImgs.map((p, i) => <FadeImg key={p.code} className={'hero-img h' + i} src={imageUrl(p.images?.[0])} alt="" />)
              : [0, 1, 2].map((i) => <div key={i} className={'hero-img skel h' + i} />)}
          </div>
        </div>
      </section>

      <Rail title="New arrivals" products={newest} loading={loading} error={error} retry={retry} />

      {(loading || fabrics.length > 0) && (
        <section className="wrap section">
          <div className="section-head" data-reveal><h2>Shop by fabric</h2></div>
          <div className="fabric-grid">
            {loading ? [0, 1, 2].map((i) => <div key={i} className="fabric-card skel" />)
              : fabrics.map((f, i) => (
                <Link key={f.fabric} to={`/shop?fabric=${encodeURIComponent(f.fabric)}`} className="fabric-card" data-reveal style={{ '--i': i % 4 }}>
                  <FadeImg src={imageUrl(f.image)} alt="" loading="lazy" />
                  <div className="fabric-label"><p className="fabric-name">{f.fabric}</p><p>{f.count} saree{f.count === 1 ? '' : 's'} · from {rupees(f.from)}</p></div>
                </Link>
              ))}
          </div>
        </section>
      )}

      <Rail title="Loved right now" products={featured} loading={loading} error={error} retry={retry} emptyText="Our favourites will hang here soon." />

      <section className="band">
        <div className="wrap section">
          <div className="section-head" data-reveal><h2>Order in four steps</h2></div>
          <ol className="steps" data-reveal>
            <li><span>1</span><p><b>Pick your saree</b><br />Add one or more to your bag.</p></li>
            <li><span>2</span><p><b>Send on WhatsApp</b><br />Your order arrives on our WhatsApp, ready to confirm.</p></li>
            <li><span>3</span><p><b>Pay by UPI or link</b><br />We confirm stock and send a secure payment link.</p></li>
            <li><span>4</span><p><b>We ship in 1–2 days</b><br />Tracking comes on WhatsApp.</p></li>
          </ol>
        </div>
      </section>

      <section className="wrap section why" data-reveal>
        <div><LoomIcon /><p><b>Handloom weaves</b><br />Breathable cotton and silk-cotton, made for Kerala weather.</p></div>
        <div><TruckIcon /><p><b>Ships all over India</b><br />{freeDelivery ? 'Free shipping on every order, all over India.' : `Free delivery on orders above ${rupees(settings.free_above)}.`}</p></div>
        <div><ShieldIcon /><p><b>Damage? We exchange</b><br />Free exchange with an unboxing video.</p></div>
        <div><WhatsAppIcon /><p><b>Real people on WhatsApp</b><br />Ask about colour, drape or blouse.</p></div>
      </section>
    </>
  )
}

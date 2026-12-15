import { useEffect, useState } from 'react'
import EmptyState from '../components/Hanger'
import { SkeletonProduct, FadeImg } from '../components/Loading'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useStore } from '../lib/store'
import { imageUrl, productUrl, rupees, waLink } from '../lib/format'
import { WhatsAppIcon } from '../components/Icons'

export default function Product() {
  const { code } = useParams()
  const nav = useNavigate()
  const { add, settings, bag, freeDelivery } = useStore()
  const [p, setP] = useState(null)
  const [state, setState] = useState('loading')
  const [img, setImg] = useState(0)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    setState('loading'); setImg(0)
    supabase.from('products').select('*').eq('code', code).eq('is_active', true).maybeSingle()
      .then(({ data }) => { setP(data); setState(data ? 'ok' : 'missing') })
  }, [code])

  if (state === 'loading') return <SkeletonProduct />
  if (state === 'missing') return <div className="wrap section"><EmptyState title="This saree has left the rack" text="It may have been sold or the code may be wrong. Have a look at what's hanging now." action="Back to the shop" /></div>

  const soldOut = p.stock <= 0
  const inBag = bag.find((i) => i.code === p.code)
  const askText = soldOut
    ? `Hi OSHE! Saree ${p.code} (${p.name}) shows sold out. Will it come back?\n${productUrl(p.code)}`
    : `Hi OSHE! I have a question about saree ${p.code} (${p.name}).\n${productUrl(p.code)}`

  return (
    <div className="wrap section product">
      <div className="gallery">
        <div className="gallery-main"><FadeImg key={img} src={imageUrl(p.images?.[img])} alt={`${p.name}, photo ${img + 1}`} /></div>
        {p.images?.length > 1 && (
          <div className="thumbs">
            {p.images.map((src, i) => (
              <button key={src} className={i === img ? 'on' : ''} onClick={() => setImg(i)} aria-label={`Show photo ${i + 1}`}>
                <img src={imageUrl(src)} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="pinfo">
        <p className="eyebrow">{p.fabric}</p>
        <h1>{p.name}</h1>
        <p className="pcode">Code: <b>{p.code}</b></p>
        <p className="pprice">{rupees(p.price)} {p.compare_price > p.price && <s>{rupees(p.compare_price)}</s>}<span className="muted small"> incl. GST · {freeDelivery ? 'free shipping all over India' : 'delivery added at checkout'}</span></p>
        <p className={'stock ' + (soldOut ? 'out' : p.stock === 1 ? 'low' : 'in')}>
          {soldOut ? 'Sold out' : p.stock === 1 ? 'Only 1 left' : 'In stock'}
        </p>
        <div className="pactions">
          {!soldOut && (
            <>
              <button className="btn btn-primary" onClick={() => { add(p); nav('/bag') }}>Order now</button>
              <button className="btn btn-ghost" onClick={() => { add(p); setAdded(true) }} disabled={inBag && inBag.qty >= p.stock}>
                {added ? 'Added to bag ✓' : 'Add to bag'}
              </button>
            </>
          )}
          <a className="btn btn-wa" href={waLink(settings.whatsapp_number, askText)} target="_blank" rel="noreferrer">
            <WhatsAppIcon /> {soldOut ? 'Ask when it’s back' : 'Ask on WhatsApp'}
          </a>
        </div>
        <dl className="specs">
          <div><dt>Colour</dt><dd>{p.colour}</dd></div>
          <div><dt>Fabric</dt><dd>{p.fabric}</dd></div>
          <div><dt>Length</dt><dd>5.5 m saree + blouse piece</dd></div>
        </dl>
        {p.description && <p className="pdesc">{p.description}</p>}
        <div className="note">
          <p><b>Delivery:</b> ships in 1–2 days. {freeDelivery ? 'Free shipping all over India, no extra charge at checkout.' : `${rupees(settings.delivery_kerala)} in Kerala, ${rupees(settings.delivery_india)} elsewhere, free above ${rupees(settings.free_above)}.`}</p>
          <p><b>Care:</b> first wash dry-clean or cold hand wash, dry in shade. Handloom colours may vary slightly from photos.</p>
          <p><Link to="/returns" className="link">Exchange &amp; returns policy</Link></p>
        </div>
      </div>
    </div>
  )
}

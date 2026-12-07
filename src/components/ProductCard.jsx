import { Link } from 'react-router-dom'
import { imageUrl, rupees } from '../lib/format'

export default function ProductCard({ p }) {
  const soldOut = p.stock <= 0
  return (
    <Link to={`/saree/${encodeURIComponent(p.code)}`} className={'card' + (soldOut ? ' sold' : '')}>
      <div className="card-img">
        <img src={imageUrl(p.images?.[0])} alt={`${p.name}, code ${p.code}`} loading="lazy" />
        {soldOut ? <span className="tag tag-dark">Sold out</span> : p.stock === 1 ? <span className="tag">Only 1 left</span> : null}
      </div>
      <div className="card-body">
        <p className="card-code">Code: {p.code}</p>
        <p className="card-name">{p.name}</p>
        <p className="card-price">{rupees(p.price)} {p.compare_price > p.price && <s>{rupees(p.compare_price)}</s>}</p>
      </div>
    </Link>
  )
}

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { imageUrl, rupees } from '../lib/format'
import { useStore } from '../lib/store'
import { FadeImg } from './Loading'

export default function ProductCard({ p, i = 0 }) {
  const { add, bag } = useStore()
  const [justAdded, setJustAdded] = useState(false)
  const soldOut = p.stock <= 0
  const inBag = bag.some((b) => b.code === p.code)
  const second = p.images?.[1]
  const href = `/saree/${encodeURIComponent(p.code)}`

  function quickAdd() {
    add(p, 1)
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 1400)
  }

  return (
    <div className={'card' + (soldOut ? ' sold' : '')} data-reveal style={{ '--i': i % 4 }}>
      <Link to={href} className="card-img" aria-label={`${p.name}, code ${p.code}`}>
        <FadeImg src={imageUrl(p.images?.[0])} alt="" loading="lazy" />
        {second && <FadeImg className="card-img-alt" src={imageUrl(second)} alt="" loading="lazy" />}
        {soldOut ? <span className="tag tag-dark">Sold out</span> : p.stock === 1 ? <span className="tag">Only 1 left</span> : null}
      </Link>
      {!soldOut && (
        <button type="button" className={'quick-add' + (justAdded || inBag ? ' on' : '')} onClick={quickAdd}
          aria-label={inBag ? `${p.code} is in your bag. Add another` : `Add ${p.code} to bag`}>
          {justAdded || inBag ? '✓' : '+'}
        </button>
      )}
      <Link to={href} className="card-body">
        <p className="card-code">Code: {p.code}</p>
        <p className="card-name">{p.name}</p>
        <p className="card-price">{rupees(p.price)} {p.compare_price > p.price && <s>{rupees(p.compare_price)}</s>}</p>
      </Link>
    </div>
  )
}

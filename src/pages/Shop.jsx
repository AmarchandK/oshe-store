import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useProducts } from '../lib/store'
import ProductCard from '../components/ProductCard'

export default function Shop() {
  const { products, loading, error } = useProducts()
  const [params, setParams] = useSearchParams()
  const fabric = params.get('fabric') || ''
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('featured')
  const [inStock, setInStock] = useState(false)

  const fabrics = useMemo(() => [...new Set(products.map((p) => p.fabric))], [products])
  const list = useMemo(() => {
    let l = products.filter((p) => (!fabric || p.fabric === fabric) && (!inStock || p.stock > 0))
    if (q.trim()) {
      const s = q.trim().toLowerCase()
      l = l.filter((p) => [p.code, p.name, p.colour, p.fabric].join(' ').toLowerCase().includes(s))
    }
    if (sort === 'low') l = [...l].sort((a, b) => a.price - b.price)
    if (sort === 'high') l = [...l].sort((a, b) => b.price - a.price)
    if (sort === 'new') l = [...l].sort((a, b) => b.created_at.localeCompare(a.created_at))
    return l
  }, [products, fabric, q, sort, inStock])

  const pick = (f) => setParams(f ? { fabric: f } : {})

  return (
    <div className="wrap section">
      <div className="section-head"><h1 className="page-title">{fabric || 'All sarees'}</h1><p className="muted">{list.length} sarees</p></div>
      <div className="filters">
        <div className="chips" role="group" aria-label="Fabric">
          <button className={'chip' + (!fabric ? ' on' : '')} onClick={() => pick('')}>All</button>
          {fabrics.map((f) => <button key={f} className={'chip' + (fabric === f ? ' on' : '')} onClick={() => pick(f)}>{f}</button>)}
        </div>
        <div className="filter-row">
          <label className="field-inline"><span className="sr-only">Search</span>
            <input type="search" placeholder="Search code or colour" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <label className="field-inline"><span className="sr-only">Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="featured">Featured</option><option value="new">Newest</option>
              <option value="low">Price: low to high</option><option value="high">Price: high to low</option>
            </select>
          </label>
          <label className="check"><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} /> In stock only</label>
        </div>
      </div>
      {loading && <p className="muted">Loading sarees…</p>}
      {error && <p className="error">Could not load sarees. Please refresh.</p>}
      {!loading && list.length === 0 && <p className="muted">No sarees match. Try another filter.</p>}
      <div className="grid">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
    </div>
  )
}

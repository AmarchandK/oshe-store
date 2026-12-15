import { useRef } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from './ProductCard'
import { SkeletonGrid } from './Loading'
import EmptyState from './Hanger'

// A sideways-scrolling row of sarees with arrows, like a boutique rack.
export default function Rail({ title, products, loading, error, retry, viewAll = '/shop', emptyText }) {
  const ref = useRef(null)
  const move = (dir) => {
    const el = ref.current
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' })
  }
  return (
    <section className="wrap section rail-section">
      <div className="section-head" data-reveal>
        <h2>{title}</h2>
        <div className="rail-actions">
          {products.length > 3 && <>
            <button type="button" className="rail-arrow" onClick={() => move(-1)} aria-label={`Scroll ${title} left`}>‹</button>
            <button type="button" className="rail-arrow" onClick={() => move(1)} aria-label={`Scroll ${title} right`}>›</button>
          </>}
          <Link to={viewAll} className="link">View all</Link>
        </div>
      </div>
      {loading ? <SkeletonGrid count={4} rail />
        : error ? <EmptyState small title="Couldn't load sarees" text="Check your connection and try again." action="Try again" onAction={retry} />
        : products.length === 0 ? <EmptyState small title="This rack is empty for now" text={emptyText || 'New sarees are on their way. Follow us on Instagram to see them first.'} action="See all sarees" />
        : <div className="rail" ref={ref}>{products.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>}
    </section>
  )
}

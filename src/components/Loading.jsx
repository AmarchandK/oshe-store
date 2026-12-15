// Loading pieces: a thin progress bar, the thread loader and shimmer skeletons.

export function ThreadLoader({ label = 'Loading' }) {
  return (
    <div className="thread-loader" role="status" aria-live="polite">
      <span className="thread-word">OSHE</span>
      <svg viewBox="0 0 120 12" width="120" height="12" aria-hidden="true">
        <path d="M2 6 C 22 0, 38 12, 60 6 S 98 0, 118 6" />
      </svg>
      <span className="sr-only">{label}…</span>
    </div>
  )
}

export function SkeletonCard() {
  return (
    <div className="card skel-card" aria-hidden="true">
      <div className="skel skel-img" />
      <div className="card-body">
        <div className="skel skel-line" style={{ width: '40%' }} />
        <div className="skel skel-line" style={{ width: '85%' }} />
        <div className="skel skel-line" style={{ width: '30%' }} />
      </div>
    </div>
  )
}

export function SkeletonGrid({ count = 8, rail = false }) {
  return (
    <div className={rail ? 'rail' : 'grid'} aria-busy="true" aria-label="Loading sarees">
      {Array.from({ length: count }, (_, i) => <SkeletonCard key={i} />)}
    </div>
  )
}

export function SkeletonProduct() {
  return (
    <div className="wrap section product" aria-busy="true" aria-label="Loading saree">
      <div className="skel" style={{ aspectRatio: '4/5', borderRadius: 18 }} />
      <div>
        <div className="skel skel-line" style={{ width: '25%' }} />
        <div className="skel skel-line skel-h" style={{ width: '70%' }} />
        <div className="skel skel-line" style={{ width: '35%' }} />
        <div className="skel skel-line" style={{ width: '50%', height: 48, marginTop: 24, borderRadius: 999 }} />
        <div className="skel skel-line" style={{ width: '90%', marginTop: 24 }} />
        <div className="skel skel-line" style={{ width: '80%' }} />
      </div>
    </div>
  )
}

// Image that fades in once it has loaded, over a soft shimmer.
export function FadeImg({ className = '', ...props }) {
  return <img {...props} className={'fade-img ' + className} onLoad={(e) => e.currentTarget.classList.add('loaded')} onError={(e) => e.currentTarget.classList.add('loaded')} />
}

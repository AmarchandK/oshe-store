// Themed click/tap effect: a rose-gold outlined shape (stadium/pill for links and
// square things, the element's own rounded shape for buttons and cards) with a soft
// glow spreading from where you press.
const TARGETS = 'button, .btn, .chip, .icon-btn, .card, .fabric-card, .nav a, .admin-side nav a, .rail-arrow, .quick-add, .thumbs button, .footer a, .link'

export function startRipple() {
  if (typeof window === 'undefined') return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  document.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    const el = e.target.closest?.(TARGETS)
    if (!el || el.disabled || el.closest('[data-no-ripple]')) return

    const cs = getComputedStyle(el)
    const r = el.getBoundingClientRect()
    // Elements with no rounding (text links, plain menu items) get a stadium ring around them.
    const stadium = parseFloat(cs.borderTopLeftRadius) === 0
    if (cs.position === 'static') el.classList.add('ripple-host')
    el.classList.add('ripple-iso')

    const ring = document.createElement('span')
    ring.className = 'press-ring' + (stadium ? ' stadium' : '') + (reduce.matches ? ' calm' : '')
    if (!stadium) ring.style.borderRadius = cs.borderRadius

    const padX = stadium ? 12 : 0
    const padY = stadium ? 6 : 0
    const w = r.width + padX * 2
    const h = r.height + padY * 2
    const size = Math.max(w, h) * 2.2
    const dot = document.createElement('span')
    dot.className = 'ripple' + (reduce.matches ? ' calm' : '')
    dot.style.width = dot.style.height = size + 'px'
    dot.style.left = e.clientX - r.left + padX - size / 2 + 'px'
    dot.style.top = e.clientY - r.top + padY - size / 2 + 'px'

    ring.appendChild(dot)
    el.appendChild(ring)
    const done = () => ring.remove()
    ring.addEventListener('animationend', (ev) => { if (ev.target === ring) done() })
    setTimeout(done, 900)
  }, { passive: true })
}

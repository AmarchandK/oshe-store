// Themed click/tap effect: a soft rose-gold ripple spreads from where you press.
const TARGETS = 'button, .btn, .chip, .icon-btn, .card, .fabric-card, .nav a, .admin-side nav a, .rail-arrow, .quick-add, .thumbs button, .footer a, .link'

export function startRipple() {
  if (typeof window === 'undefined') return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  document.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    const el = e.target.closest?.(TARGETS)
    if (!el || el.disabled || el.closest('[data-no-ripple]')) return
    const r = el.getBoundingClientRect()
    const size = Math.max(r.width, r.height) * 2.2
    const dot = document.createElement('span')
    dot.className = 'ripple' + (reduce.matches ? ' calm' : '')
    dot.style.width = dot.style.height = size + 'px'
    dot.style.left = e.clientX - r.left - size / 2 + 'px'
    dot.style.top = e.clientY - r.top - size / 2 + 'px'
    if (getComputedStyle(el).position === 'static') el.classList.add('ripple-host')
    el.classList.add('ripple-clip')
    el.appendChild(dot)
    const done = () => dot.remove()
    dot.addEventListener('animationend', done, { once: true })
    setTimeout(done, 900)
  }, { passive: true })
}

// Fade/slide elements in as they scroll into view. Mark them with data-reveal.
// New elements (e.g. products that load later) are picked up automatically.
export function startReveal() {
  if (typeof window === 'undefined') return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce || !('IntersectionObserver' in window)) {
    document.documentElement.classList.add('no-reveal')
    return
  }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })

  const scan = (root) => {
    root.querySelectorAll?.('[data-reveal]:not(.in):not([data-watched])').forEach((el) => {
      el.setAttribute('data-watched', '')
      io.observe(el)
    })
  }
  scan(document)
  new MutationObserver((muts) => {
    for (const m of muts) m.addedNodes.forEach((n) => { if (n.nodeType === 1) { if (n.matches?.('[data-reveal]')) scan(n.parentNode); else scan(n) } })
  }).observe(document.body, { childList: true, subtree: true })
}

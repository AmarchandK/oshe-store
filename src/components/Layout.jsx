import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useStore, useProducts } from '../lib/store'
import { BagIcon, MenuIcon, CloseIcon, InstaIcon, WhatsAppIcon } from './Icons'
import { waLink } from '../lib/format'

export default function Layout() {
  const { count, settings } = useStore()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [showTop, setShowTop] = useState(false)
  const [progress, setProgress] = useState(false)
  useEffect(() => {
    setOpen(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
    setProgress(true)
    const t = setTimeout(() => setProgress(false), 600)
    return () => clearTimeout(t)
  }, [loc.pathname, loc.search])
  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => { setScrolled(window.scrollY > 8); setShowTop(window.scrollY > 900) })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [])

  // Menu shows only fabrics that have sarees right now (most first), so no link leads to an empty rack.
  const { products } = useProducts()
  const counts = {}
  products.forEach((p) => { counts[p.fabric] = (counts[p.fabric] || 0) + 1 })
  const fabricLinks = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 3)
    .map((f) => ['/shop?fabric=' + encodeURIComponent(f), f.replace(/ Pattu$/, '')])
  const nav = [['/shop', 'Shop all'], ...fabricLinks, ['/how-to-order', 'How to order']]

  return (
    <div className="site">
      <div className={'route-bar' + (progress ? ' go' : '')} aria-hidden="true" />
      {settings.announcement && <div className="announce">{settings.announcement}</div>}
      <header className={'header' + (scrolled ? ' scrolled' : '')}>
        <div className="wrap header-row">
          <button className="icon-btn only-mobile" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
          <Link to="/" className="brand" aria-label="OSHE home">
            <img src={import.meta.env.BASE_URL + 'brand/logo-512.jpg'} alt="" />
            <span>OSHE</span>
          </Link>
          <nav className={'nav' + (open ? ' open' : '')} aria-label="Main">
            {nav.map(([to, label]) => {
              const here = loc.pathname + (loc.search || '')
              return <Link key={to} to={to} className={here === to.replace(/%20/g, ' ') || here === to ? 'active' : ''} aria-current={here === to ? 'page' : undefined}>{label}</Link>
            })}
          </nav>
          <Link to="/bag" className="icon-btn bag-btn" aria-label={`Your bag, ${count} items`}>
            <BagIcon />{count > 0 && <span className="badge">{count}</span>}
          </Link>
        </div>
      </header>
      <main><div className="page-enter" key={loc.pathname}><Outlet /></div></main>
      <button type="button" className={'to-top' + (showTop ? ' show' : '')} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top" tabIndex={showTop ? 0 : -1}>↑</button>
      <footer className="footer">
        <div className="wrap footer-grid">
          <div>
            <p className="footer-brand">OSHE</p>
            <p className="muted-light">Handloom &amp; heritage sarees from Kerala.<br /><em>Drape Confidence.</em></p>
            <div className="footer-social">
              {settings.instagram && <a href={settings.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><InstaIcon /></a>}
              {settings.whatsapp_number && <a href={waLink(settings.whatsapp_number, 'Hi OSHE!')} target="_blank" rel="noreferrer" aria-label="WhatsApp"><WhatsAppIcon /></a>}
            </div>
          </div>
          <div>
            <p className="footer-h">Shop</p>
            <Link to="/shop">All sarees</Link>
            {fabricLinks.map(([to]) => <Link key={to} to={to}>{decodeURIComponent(to.split('=')[1])}</Link>)}
          </div>
          <div>
            <p className="footer-h">Help</p>
            <Link to="/how-to-order">How to order</Link>
            <Link to="/shipping">Shipping</Link>
            <Link to="/returns">Exchange &amp; returns</Link>
            <Link to="/about">About OSHE</Link>
            <Link to="/contact">Contact us</Link>
          </div>
          <div>
            <p className="footer-h">Legal</p>
            <Link to="/privacy">Privacy policy</Link>
            <Link to="/terms">Terms</Link>
          </div>
        </div>
        <div className="wrap footer-bottom">© {new Date().getFullYear()} OSHE. All rights reserved.</div>
      </footer>
    </div>
  )
}

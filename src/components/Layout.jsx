import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useStore } from '../lib/store'
import { BagIcon, MenuIcon, CloseIcon, InstaIcon, WhatsAppIcon } from './Icons'
import { waLink } from '../lib/format'

export default function Layout() {
  const { count, settings } = useStore()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  useEffect(() => { setOpen(false); window.scrollTo(0, 0) }, [loc.pathname, loc.search])

  const nav = [
    ['/shop', 'Shop all'],
    ['/shop?fabric=Kanji%20Cotton', 'Kanji Cotton'],
    ['/shop?fabric=Narayanpet%20Pattu', 'Narayanpet'],
    ['/shop?fabric=Tissue%20Silk', 'Tissue Silk'],
    ['/how-to-order', 'How to order'],
  ]

  return (
    <div className="site">
      {settings.announcement && <div className="announce">{settings.announcement}</div>}
      <header className="header">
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
      <main><Outlet /></main>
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
            <Link to="/shop?fabric=Kanji%20Cotton">Kanji Cotton</Link>
            <Link to="/shop?fabric=Narayanpet%20Pattu">Narayanpet Pattu</Link>
            <Link to="/shop?fabric=Tissue%20Silk">Tissue Silk</Link>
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

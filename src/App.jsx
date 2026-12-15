import { lazy, Suspense } from 'react'
import { ThreadLoader } from './components/Loading'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { StoreProvider } from './lib/store'

// After a new deploy, an open tab may ask for an admin file that no longer exists.
// Reload once to pick up the new version instead of showing a blank page.
const lazyPage = (load) => lazy(() => load().catch((err) => {
  const last = Number(sessionStorage.getItem('oshe-reloaded') || 0)
  if (Date.now() - last > 10000) {
    sessionStorage.setItem('oshe-reloaded', String(Date.now()))
    window.location.reload()
    return new Promise(() => {})
  }
  throw err
}))
import Layout from './components/Layout'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Product from './pages/Product'
import Bag from './pages/Bag'
import { About, HowToOrder, Shipping, Returns, Privacy, Terms, Contact, NotFound } from './pages/Info'
const Pay = lazyPage(() => import('./pages/Pay'))
const AdminApp = lazyPage(() => import('./admin/AdminApp'))
const Dashboard = lazyPage(() => import('./admin/Dashboard'))
const Orders = lazyPage(() => import('./admin/Orders'))
const Products = lazyPage(() => import('./admin/Products'))
const Accounts = lazyPage(() => import('./admin/Accounts'))
const Settings = lazyPage(() => import('./admin/Settings'))

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Suspense fallback={<ThreadLoader />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="shop" element={<Shop />} />
            <Route path="saree/:code" element={<Product />} />
            <Route path="bag" element={<Bag />} />
            <Route path="about" element={<About />} />
            <Route path="how-to-order" element={<HowToOrder />} />
            <Route path="shipping" element={<Shipping />} />
            <Route path="returns" element={<Returns />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="terms" element={<Terms />} />
            <Route path="contact" element={<Contact />} />
            <Route path="pay/:token" element={<Pay />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="admin" element={<AdminApp />}>
            <Route index element={<Dashboard />} />
            <Route path="orders" element={<Orders />} />
            <Route path="products" element={<Products />} />
            <Route path="accounts" element={<Accounts />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
        </Suspense>
      </HashRouter>
    </StoreProvider>
  )
}

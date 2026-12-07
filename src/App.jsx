import { lazy, Suspense } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { StoreProvider } from './lib/store'
import Layout from './components/Layout'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Product from './pages/Product'
import Bag from './pages/Bag'
import { About, HowToOrder, Shipping, Returns, Privacy, Terms, NotFound } from './pages/Info'
const AdminApp = lazy(() => import('./admin/AdminApp'))
const Dashboard = lazy(() => import('./admin/Dashboard'))
const Orders = lazy(() => import('./admin/Orders'))
const Products = lazy(() => import('./admin/Products'))
const Accounts = lazy(() => import('./admin/Accounts'))
const Settings = lazy(() => import('./admin/Settings'))

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Suspense fallback={<p className="wrap section muted">Loading…</p>}>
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

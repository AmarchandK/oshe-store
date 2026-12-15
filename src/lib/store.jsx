import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'

const StoreContext = createContext(null)
const BAG_KEY = 'oshe-bag-v1'

const DEFAULT_SETTINGS = { whatsapp_number: '', upi_id: '', delivery_kerala: 0, delivery_india: 0, free_above: 2999, announcement: '', instagram: '', contact_name: '', contact_email: '', contact_phone: '', business_address: '', business_hours: '' }

export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [bag, setBag] = useState(() => {
    try { return JSON.parse(localStorage.getItem(BAG_KEY)) || [] } catch { return [] }
  })

  useEffect(() => {
    supabase.from('settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => {
      if (data) setSettings({ ...DEFAULT_SETTINGS, ...data })
    })
  }, [])

  useEffect(() => { localStorage.setItem(BAG_KEY, JSON.stringify(bag)) }, [bag])

  const api = useMemo(() => ({
    settings,
    bag,
    count: bag.reduce((s, i) => s + i.qty, 0),
    add(p, qty = 1) {
      setBag((b) => {
        const found = b.find((i) => i.code === p.code)
        if (found) return b.map((i) => i.code === p.code ? { ...i, qty: Math.min(i.qty + qty, Math.max(p.stock, 1)) } : i)
        return [...b, { code: p.code, name: p.name, price: p.price, image: p.images?.[0] || '', stock: p.stock, qty }]
      })
    },
    setQty(code, qty) { setBag((b) => b.map((i) => i.code === code ? { ...i, qty: Math.max(1, Math.min(qty, 10)) } : i)) },
    remove(code) { setBag((b) => b.filter((i) => i.code !== code)) },
    clear() { setBag([]) },
    // Both delivery charges set to 0 in admin = free delivery everywhere.
    freeDelivery: !Number(settings.delivery_kerala) && !Number(settings.delivery_india),
    deliveryFor(state, subtotal) {
      if (subtotal >= settings.free_above) return 0
      return /^kerala/i.test(state || '') ? settings.delivery_kerala : settings.delivery_india
    },
  }), [settings, bag])

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>
}

export const useStore = () => useContext(StoreContext)

// Products are fetched once and shared between pages, so moving around the shop is instant.
let productCache = null
let productRequest = null
function fetchProducts(force = false) {
  if (force) productRequest = null
  if (!productRequest) {
    productRequest = supabase.from('products').select('*').eq('is_active', true).order('sort').order('created_at')
      .then(({ data, error }) => {
        if (error) { productRequest = null; throw error }
        productCache = data || []
        return productCache
      })
  }
  return productRequest
}

export function useProducts() {
  const [state, setState] = useState(() => productCache
    ? { loading: false, products: productCache, error: null }
    : { loading: true, products: [], error: null })
  const load = (force) => {
    setState((s) => ({ ...s, loading: !productCache || force, error: null }))
    fetchProducts(force)
      .then((products) => setState({ loading: false, products, error: null }))
      .catch((error) => setState({ loading: false, products: productCache || [], error }))
  }
  useEffect(() => { load(false) }, [])
  return { ...state, retry: () => load(true) }
}

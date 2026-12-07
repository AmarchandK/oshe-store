import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { rupees } from '../lib/format'

const SOLD = ['paid', 'shipped', 'delivered']

export default function Dashboard() {
  const [d, setD] = useState(null)
  useEffect(() => {
    const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0)
    Promise.all([
      supabase.from('orders').select('order_no,customer_name,total,status,created_at').order('created_at', { ascending: false }).limit(200),
      supabase.from('products').select('code,name,stock,is_active').eq('is_active', true).lte('stock', 1).order('stock'),
    ]).then(([o, p]) => {
      const orders = o.data || []
      const month = orders.filter((x) => new Date(x.created_at) >= monthStart)
      setD({
        newCount: orders.filter((x) => x.status === 'new').length,
        toShip: orders.filter((x) => x.status === 'paid').length,
        monthSales: month.filter((x) => SOLD.includes(x.status)).reduce((s, x) => s + x.total, 0),
        monthOrders: month.filter((x) => SOLD.includes(x.status)).length,
        recent: orders.slice(0, 8),
        low: p.data || [],
      })
    })
  }, [])
  if (!d) return <p className="muted">Loading…</p>
  return (
    <div>
      <h1>Dashboard</h1>
      <div className="stats">
        <Link to="/admin/orders?status=new" className="stat"><p className="stat-n">{d.newCount}</p><p>New orders to confirm</p></Link>
        <Link to="/admin/orders?status=paid" className="stat"><p className="stat-n">{d.toShip}</p><p>Paid, waiting to ship</p></Link>
        <div className="stat"><p className="stat-n">{rupees(d.monthSales)}</p><p>Sales this month ({d.monthOrders} orders)</p></div>
        <Link to="/admin/products" className="stat"><p className="stat-n">{d.low.length}</p><p>Sarees with 0–1 left</p></Link>
      </div>
      <div className="admin-cols">
        <div className="panel">
          <h2>Latest orders</h2>
          {d.recent.length === 0 ? <p className="muted">No orders yet.</p> : (
            <table className="table"><tbody>
              {d.recent.map((o) => <tr key={o.order_no}><td>#{o.order_no}</td><td>{o.customer_name}</td><td>{rupees(o.total)}</td><td><span className={'pill s-' + o.status}>{o.status}</span></td></tr>)}
            </tbody></table>
          )}
        </div>
        <div className="panel">
          <h2>Low stock</h2>
          {d.low.length === 0 ? <p className="muted">All good.</p> : (
            <table className="table"><tbody>
              {d.low.map((p) => <tr key={p.code}><td>{p.code}</td><td>{p.name}</td><td>{p.stock === 0 ? 'Sold out' : '1 left'}</td></tr>)}
            </tbody></table>
          )}
        </div>
      </div>
    </div>
  )
}

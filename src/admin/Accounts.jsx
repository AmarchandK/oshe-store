import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { rupees } from '../lib/format'

const SOLD = ['paid', 'shipped', 'delivered']
const CATS = ['Stock purchase', 'Ads', 'Packaging', 'Courier', 'Website & apps', 'Photography', 'Other']
const thisMonth = () => new Date().toISOString().slice(0, 7)

function csv(name, rows) {
  if (!rows.length) return
  const keys = Object.keys(rows[0])
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const text = [keys.join(','), ...rows.map((r) => keys.map((k) => esc(r[k])).join(','))].join('\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }))
  a.download = name; a.click()
}

export default function Accounts() {
  const [month, setMonth] = useState(thisMonth())
  const [orders, setOrders] = useState([])
  const [expenses, setExpenses] = useState([])
  const [costs, setCosts] = useState({})
  const [f, setF] = useState({ spent_on: new Date().toISOString().slice(0, 10), category: 'Ads', amount: '', note: '' })
  const [msg, setMsg] = useState('')

  async function load() {
    const start = `${month}-01`
    const d = new Date(start); d.setMonth(d.getMonth() + 1)
    const end = d.toISOString().slice(0, 10)
    const [o, e, c] = await Promise.all([
      supabase.from('orders').select('*').gte('created_at', start).lt('created_at', end).in('status', SOLD).order('created_at'),
      supabase.from('expenses').select('*').gte('spent_on', start).lt('spent_on', end).order('spent_on'),
      supabase.from('product_costs').select('*'),
    ])
    setOrders(o.data || []); setExpenses(e.data || [])
    setCosts(Object.fromEntries((c.data || []).map((x) => [x.code, x.cost])))
  }
  useEffect(() => { load() }, [month])

  const sum = useMemo(() => {
    const sales = orders.reduce((s, o) => s + o.subtotal, 0)
    const delivery = orders.reduce((s, o) => s + o.delivery, 0)
    const sarees = orders.reduce((s, o) => s + o.items.reduce((a, i) => a + i.qty, 0), 0)
    const cogs = orders.reduce((s, o) => s + o.items.reduce((a, i) => a + (costs[i.code] || 0) * i.qty, 0), 0)
    const gst = Math.round(sales * 5 / 105)
    const spend = expenses.filter((x) => x.category !== 'Stock purchase').reduce((s, x) => s + x.amount, 0)
    const stockBought = expenses.filter((x) => x.category === 'Stock purchase').reduce((s, x) => s + x.amount, 0)
    const byCat = CATS.map((c) => [c, expenses.filter((x) => x.category === c).reduce((s, x) => s + x.amount, 0)]).filter(([, v]) => v)
    return { sales, delivery, sarees, cogs, gst, spend, stockBought, byCat, profit: sales + delivery - gst - cogs - spend }
  }, [orders, expenses, costs])

  async function addExpense(e) {
    e.preventDefault(); setMsg('')
    const { error } = await supabase.from('expenses').insert({ ...f, amount: Number(f.amount) })
    if (error) setMsg(error.message); else { setF({ ...f, amount: '', note: '' }); load() }
  }
  async function delExpense(id) {
    if (!window.confirm('Delete this expense?')) return
    await supabase.from('expenses').delete().eq('id', id); load()
  }

  return (
    <div>
      <div className="admin-head">
        <h1>Accounts</h1>
        <label className="row-gap">Month <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} /></label>
      </div>
      <div className="stats">
        <div className="stat"><p className="stat-n">{rupees(sum.sales)}</p><p>Saree sales ({sum.sarees} sold, {orders.length} orders)</p></div>
        <div className="stat"><p className="stat-n">{rupees(sum.cogs)}</p><p>Cost of sarees sold</p></div>
        <div className="stat"><p className="stat-n">{rupees(sum.spend)}</p><p>Expenses (ads, packing, courier…)</p></div>
        <div className="stat"><p className={'stat-n ' + (sum.profit < 0 ? 'error' : '')}>{rupees(sum.profit)}</p><p>Profit after GST and costs</p></div>
      </div>
      <div className="admin-cols">
        <div className="panel">
          <h2>How profit is worked out</h2>
          <table className="table"><tbody>
            <tr><td>Saree sales</td><td>{rupees(sum.sales)}</td></tr>
            <tr><td>+ Delivery charged</td><td>{rupees(sum.delivery)}</td></tr>
            <tr><td>− GST inside prices (5%)</td><td>{rupees(sum.gst)}</td></tr>
            <tr><td>− Cost of sarees sold</td><td>{rupees(sum.cogs)}</td></tr>
            <tr><td>− Expenses</td><td>{rupees(sum.spend)}</td></tr>
            <tr><td><b>Profit</b></td><td><b>{rupees(sum.profit)}</b></td></tr>
          </tbody></table>
          <p className="muted small">Counts orders marked paid, shipped or delivered. Stock purchases ({rupees(sum.stockBought)} this month) are cash spent on inventory, already counted through “cost of sarees sold”, so they are not subtracted twice. Ask your CA for the official GST figures.</p>
          <div className="row-gap">
            <button className="btn btn-ghost small" onClick={() => csv(`oshe-orders-${month}.csv`, orders.map((o) => ({ order: o.order_no, date: o.created_at.slice(0, 10), customer: o.customer_name, phone: o.phone, state: o.state, sarees: o.items.map((i) => `${i.code}x${i.qty}`).join(' '), subtotal: o.subtotal, delivery: o.delivery, total: o.total, status: o.status, payment_ref: o.payment_ref })))}>Download orders CSV</button>
            <button className="btn btn-ghost small" onClick={() => csv(`oshe-expenses-${month}.csv`, expenses.map(({ spent_on, category, amount, note }) => ({ spent_on, category, amount, note })))}>Download expenses CSV</button>
          </div>
        </div>
        <div className="panel">
          <h2>Expenses</h2>
          <form className="form-grid" onSubmit={addExpense}>
            <label>Date<input type="date" required value={f.spent_on} onChange={(e) => setF({ ...f, spent_on: e.target.value })} /></label>
            <label>Type<select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
            <label>Amount (₹)<input type="number" min="0" required value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} /></label>
            <label>Note<input value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="Instagram boost, 3 days" /></label>
            <button className="btn btn-primary span2">Add expense</button>
          </form>
          {msg && <p className="error">{msg}</p>}
          {sum.byCat.length > 0 && <p className="small" style={{ marginTop: 12 }}>{sum.byCat.map(([c, v]) => `${c}: ${rupees(v)}`).join(' · ')}</p>}
          <table className="table"><tbody>
            {expenses.map((x) => <tr key={x.id}><td>{x.spent_on}</td><td>{x.category}</td><td>{x.note}</td><td>{rupees(x.amount)}</td><td><button className="link-btn" onClick={() => delExpense(x.id)}>Delete</button></td></tr>)}
          </tbody></table>
        </div>
      </div>
    </div>
  )
}

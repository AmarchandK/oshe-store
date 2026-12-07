import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { imageUrl, rupees } from '../lib/format'

const EMPTY = { code: '', name: '', fabric: 'Kanji Cotton', colour: '', description: '', price: 1199, compare_price: '', stock: 1, is_active: true, featured: false, images: [], sort: 0, cost: '' }
const FABRICS = ['Kanji Cotton', 'Chettinad Cotton', 'Handloom Cotton', 'Narayanpet Pattu', 'Velthari', 'Tissue Khadi', 'Tissue Silk', 'Linen Tissue Silk']

// Shrink photos in the browser before upload: phone photos are 3–8 MB.
async function shrink(file, max = 1400) {
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale)
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
  return new Promise((res) => c.toBlob(res, 'image/jpeg', 0.85))
}

export default function Products() {
  const [rows, setRows] = useState([])
  const [costs, setCosts] = useState({})
  const [edit, setEdit] = useState(null)
  const [q, setQ] = useState('')
  const [msg, setMsg] = useState('')

  async function load() {
    const [p, c] = await Promise.all([
      supabase.from('products').select('*').order('sort').order('created_at'),
      supabase.from('product_costs').select('*'),
    ])
    setRows(p.data || [])
    setCosts(Object.fromEntries((c.data || []).map((x) => [x.code, x.cost])))
  }
  useEffect(() => { load() }, [])

  async function patch(p, change) {
    setRows((r) => r.map((x) => x.id === p.id ? { ...x, ...change } : x))
    const { error } = await supabase.from('products').update(change).eq('id', p.id)
    if (error) { setMsg(error.message); load() }
  }

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return s ? rows.filter((p) => [p.code, p.name, p.fabric, p.colour].join(' ').toLowerCase().includes(s)) : rows
  }, [rows, q])

  return (
    <div>
      <div className="admin-head">
        <h1>Products <span className="muted small">({rows.length})</span></h1>
        <div className="row-gap">
          <input type="search" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
          <button className="btn btn-primary" onClick={() => setEdit({ ...EMPTY, sort: rows.length + 1 })}>+ Add saree</button>
        </div>
      </div>
      {msg && <p className="error">{msg}</p>}
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th></th><th>Code</th><th>Name</th><th>Price</th><th>Cost</th><th>Stock</th><th>Live</th><th>Featured</th><th></th></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className={p.is_active ? '' : 'dim'}>
                <td><img className="thumb" src={imageUrl(p.images?.[0])} alt="" /></td>
                <td><b>{p.code}</b></td>
                <td>{p.name}<br /><span className="muted small">{p.fabric}</span></td>
                <td>{rupees(p.price)}</td>
                <td>{costs[p.code] != null ? rupees(costs[p.code]) : '—'}</td>
                <td>
                  <div className="qty">
                    <button aria-label={`One less ${p.code}`} onClick={() => patch(p, { stock: Math.max(0, p.stock - 1) })}>−</button>
                    <span className={p.stock === 0 ? 'error' : ''}>{p.stock}</span>
                    <button aria-label={`One more ${p.code}`} onClick={() => patch(p, { stock: p.stock + 1 })}>+</button>
                  </div>
                </td>
                <td><input type="checkbox" aria-label={`${p.code} visible in shop`} checked={p.is_active} onChange={(e) => patch(p, { is_active: e.target.checked })} /></td>
                <td><input type="checkbox" aria-label={`${p.code} featured`} checked={p.featured} onChange={(e) => patch(p, { featured: e.target.checked })} /></td>
                <td><button className="link-btn" onClick={() => setEdit({ ...p, compare_price: p.compare_price ?? '', cost: costs[p.code] ?? '' })}>Edit</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {edit && <Editor item={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); load() }} />}
    </div>
  )
}

function Editor({ item, onClose, onSaved }) {
  const [f, setF] = useState(item)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const set = (k, cast) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : cast ? cast(e.target.value) : e.target.value })

  async function upload(e) {
    const files = [...e.target.files]; if (!files.length) return
    if (!f.code) { setErr('Enter the saree code first.'); return }
    setBusy(true); setErr('')
    const urls = []
    for (const file of files) {
      const blob = await shrink(file)
      const path = `${f.code}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`
      const { error } = await supabase.storage.from('product-images').upload(path, blob, { contentType: 'image/jpeg' })
      if (error) { setErr(error.message); break }
      urls.push(supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl)
    }
    setF((x) => ({ ...x, images: [...x.images, ...urls] }))
    setBusy(false); e.target.value = ''
  }

  const move = (i, d) => setF((x) => { const a = [...x.images]; const j = i + d; if (j < 0 || j >= a.length) return x; [a[i], a[j]] = [a[j], a[i]]; return { ...x, images: a } })
  const drop = (i) => setF((x) => ({ ...x, images: x.images.filter((_, n) => n !== i) }))

  async function save(e) {
    e.preventDefault(); setBusy(true); setErr('')
    const code = f.code.trim().toUpperCase().replace(/\s+/g, '-')
    const row = {
      code, name: f.name.trim(), fabric: f.fabric.trim(), colour: f.colour.trim(), description: f.description,
      price: Number(f.price), compare_price: f.compare_price === '' ? null : Number(f.compare_price),
      stock: Number(f.stock), is_active: f.is_active, featured: f.featured, images: f.images, sort: Number(f.sort) || 0,
    }
    const res = f.id ? await supabase.from('products').update(row).eq('id', f.id) : await supabase.from('products').insert(row)
    if (!res.error && f.cost !== '') await supabase.from('product_costs').upsert({ code, cost: Number(f.cost) })
    setBusy(false)
    if (res.error) setErr(res.error.message.includes('duplicate') ? 'That code is already used by another saree.' : res.error.message)
    else onSaved()
  }

  async function remove() {
    if (!window.confirm(`Delete ${f.code} permanently? Hiding it (untick "Live") keeps its history.`)) return
    const { error } = await supabase.from('products').delete().eq('id', f.id)
    if (error) setErr(error.message); else onSaved()
  }

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={f.id ? `Edit ${f.code}` : 'Add saree'}>
      <form className="modal-card" onSubmit={save}>
        <div className="admin-head"><h2>{f.id ? `Edit ${f.code}` : 'Add a saree'}</h2><button type="button" className="link-btn" onClick={onClose}>Close</button></div>
        <div className="form-grid">
          <label>Code (shown in reels)<input required value={f.code} onChange={set('code')} placeholder="MEERA" /></label>
          <label>Name<input required value={f.name} onChange={set('name')} placeholder="Mustard Kanji Cotton" /></label>
          <label>Fabric<input required list="fabrics" value={f.fabric} onChange={set('fabric')} /><datalist id="fabrics">{FABRICS.map((x) => <option key={x} value={x} />)}</datalist></label>
          <label>Colour<input value={f.colour} onChange={set('colour')} placeholder="Mustard with black zari border" /></label>
          <label>Price (₹, incl. GST)<input required type="number" min="0" value={f.price} onChange={set('price')} /></label>
          <label>Old price (optional, shows struck out)<input type="number" min="0" value={f.compare_price} onChange={set('compare_price')} /></label>
          <label>Stock<input required type="number" min="0" value={f.stock} onChange={set('stock')} /></label>
          <label>Your cost (₹, only you see this)<input type="number" min="0" value={f.cost} onChange={set('cost')} /></label>
          <label>Order in shop (lower first)<input type="number" value={f.sort} onChange={set('sort')} /></label>
          <div className="checks">
            <label className="check"><input type="checkbox" checked={f.is_active} onChange={set('is_active')} /> Live in shop</label>
            <label className="check"><input type="checkbox" checked={f.featured} onChange={set('featured')} /> Featured on home</label>
          </div>
          <label className="span2">Description<textarea rows={3} value={f.description || ''} onChange={set('description')} /></label>
        </div>
        <div className="images">
          {f.images.map((src, i) => (
            <figure key={src}>
              <img src={imageUrl(src)} alt={`Photo ${i + 1}`} />
              <figcaption>
                <button type="button" onClick={() => move(i, -1)} aria-label="Move left">←</button>
                <button type="button" onClick={() => drop(i)} aria-label="Remove photo">✕</button>
                <button type="button" onClick={() => move(i, 1)} aria-label="Move right">→</button>
              </figcaption>
            </figure>
          ))}
          <label className="upload">+ Add photos<input type="file" accept="image/*" multiple onChange={upload} hidden /></label>
        </div>
        <p className="muted small">First photo is the cover. Photos are resized automatically.</p>
        {err && <p className="error" role="alert">{err}</p>}
        <div className="row-gap end">
          {f.id && <button type="button" className="btn btn-danger" onClick={remove}>Delete</button>}
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </div>
  )
}

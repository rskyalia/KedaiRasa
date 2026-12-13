import { useEffect, useState } from 'react'
import { menu, addons } from './data.js'

export const catalog = [...menu.map(c => [c.title, c.items]), ['Add-ons', addons]].flatMap(([cat, items]) => items.map(([name, price, info]) => ({ name, price: Number(price), info, cat })))
export const money = n => '$' + n.toFixed(2)
const steps = ['Diterima', 'Dimasak', 'Siap', 'Selesai']
const stars = n => '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(n)
const average = list => list.length ? (list.reduce((s, r) => s + r.rating, 0) / list.length).toFixed(1) : ''

export function useStored(key, initial) {
  const read = () => {
    try {
      return JSON.parse(localStorage.getItem('kedai:' + key)) ?? initial
    } catch {
      return initial
    }
  }
  const [value, setValue] = useState(read)
  useEffect(() => {
    try {
      localStorage.setItem('kedai:' + key, JSON.stringify(value))
    } catch {}
  }, [value])
  useEffect(() => {
    const sync = e => { if (e.key === 'kedai:' + key && e.newValue !== JSON.stringify(value)) setValue(read()) }
    addEventListener('storage', sync)
    return () => removeEventListener('storage', sync)
  }, [value])
  return [value, setValue]
}

export function Order({ cart, add, setCart, orders, setOrders, reviews }) {
  const [cat, setCat] = useState('Semua')
  const [query, setQuery] = useState('')
  const [form, setForm] = useState({ name: '', type: 'Makan di tempat', address: '', note: '' })
  const lines = catalog.filter(i => cart[i.name]).map(i => ({ name: i.name, price: i.price, qty: cart[i.name] }))
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0)
  const shown = catalog.filter(i => (cat === 'Semua' || i.cat === cat) && (i.name + i.info).toLowerCase().includes(query.toLowerCase()))
  const field = key => ({ value: form[key], onChange: e => setForm({ ...form, [key]: e.target.value }) })
  const submit = e => {
    e.preventDefault()
    if (!lines.length) return
    setOrders([{ ...form, id: 'KR-' + Date.now().toString(36).slice(-5).toUpperCase(), lines, total, status: 0, time: new Date().toLocaleString('id-ID') }, ...orders])
    setCart({})
  }
  return (
    <section className="builder" id="pesan">
      <div>
        <h2>Pilih menumu</h2>
        <input type="search" placeholder="Cari menu atau bahan" aria-label="Cari menu" value={query} onChange={e => setQuery(e.target.value)} />
        <div className="chips">{['Semua', ...new Set(catalog.map(i => i.cat))].map(c => <button key={c} aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>)}</div>
        <div className="grid">
          {shown.map(i => {
            const rated = reviews.filter(r => r.item === i.name)
            return (
              <article key={i.name}>
                <b>{i.name}</b>
                <small>{i.info || i.cat}{rated.length > 0 && ` · ★ ${average(rated)}`}</small>
                <p><b>{money(i.price)}</b><button onClick={() => add(i.name)} aria-label={'Tambah ' + i.name}>+ Tambah</button></p>
              </article>
            )
          })}
          {!shown.length && <p>Menu tidak ditemukan.</p>}
        </div>
      </div>
      <div className="side">
        <form className="ticket" onSubmit={submit}>
          <h3>Keranjang</h3>
          {!lines.length && <p>Masih kosong. Perutmu tahu itu.</p>}
          {lines.map(l => (
            <p key={l.name}>
              <span>{l.name}</span>
              <span><button type="button" onClick={() => add(l.name, -1)} aria-label="Kurangi">−</button> {l.qty} <button type="button" onClick={() => add(l.name)} aria-label="Tambah">+</button></span>
            </p>
          ))}
          <p className="total"><span>Total</span><span>{money(total)}</span></p>
          <input required pattern=".*\S.*" placeholder="Nama pemesan" {...field('name')} />
          <select aria-label="Jenis pesanan" {...field('type')}><option>Makan di tempat</option><option>Take away</option><option>Delivery</option></select>
          {form.type === 'Delivery' && <textarea required placeholder="Alamat pengantaran" {...field('address')} />}
          <textarea placeholder="Catatan: tanpa bawang, saus dipisah" {...field('note')} />
          <button disabled={!lines.length}>Pesan sekarang</button>
        </form>
        {orders.slice(0, 3).map(o => (
          <div className="ticket" key={o.id}>
            <p><b>{o.id}</b><span>{money(o.total)}</span></p>
            <ol className="steps">{o.status < 0 ? <li className="on">Dibatalkan</li> : steps.map((s, n) => <li key={s} className={n <= o.status ? 'on' : ''}>{s}</li>)}</ol>
          </div>
        ))}
      </div>
    </section>
  )
}

export function Reviews({ reviews, setReviews }) {
  const blank = { name: '', item: catalog[0].name, rating: 0, text: '' }
  const [form, setForm] = useState(blank)
  const [filter, setFilter] = useState(0)
  const field = key => ({ value: form[key], onChange: e => setForm({ ...form, [key]: e.target.value }) })
  const submit = e => {
    e.preventDefault()
    if (!form.rating) return
    setReviews([{ ...form, id: Date.now(), reply: '' }, ...reviews])
    setForm(blank)
  }
  return (
    <section className="builder" id="ulasan">
      <div>
        <h2>Ulasan pelanggan</h2>
        <p className="vision">{reviews.length ? `${average(reviews)} dari 5 · ${reviews.length} ulasan` : 'Belum ada ulasan. Jadilah yang pertama.'}</p>
        <div className="chips">{[0, 5, 4, 3, 2, 1].map(n => <button key={n} aria-pressed={filter === n} onClick={() => setFilter(n)}>{n ? `${n} ★ (${reviews.filter(r => r.rating === n).length})` : 'Semua'}</button>)}</div>
        {reviews.filter(r => !filter || r.rating === filter).map(r => (
          <blockquote key={r.id}>
            <b>{r.name}</b> <span aria-label={r.rating + ' bintang'}>{stars(r.rating)}</span>
            <small> {r.item}</small>
            <p>{r.text}</p>
            {r.reply && <p className="reply">Balasan kedai: {r.reply}</p>}
          </blockquote>
        ))}
      </div>
      <form className="ticket" onSubmit={submit}>
        <h3>Tulis ulasan</h3>
        <div className="rating">{[1, 2, 3, 4, 5].map(n => <button type="button" key={n} aria-label={n + ' bintang'} onClick={() => setForm({ ...form, rating: n })}>{n <= form.rating ? '★' : '☆'}</button>)}</div>
        <input required pattern=".*\S.*" placeholder="Nama" {...field('name')} />
        <select aria-label="Menu yang diulas" {...field('item')}>{catalog.map(i => <option key={i.name}>{i.name}</option>)}</select>
        <textarea required placeholder="Ceritakan rasanya" {...field('text')} />
        <button disabled={!form.rating}>Kirim ulasan</button>
      </form>
    </section>
  )
}

export function Staff({ orders, setOrders, reviews, setReviews }) {
  const [open, setOpen] = useState(false)
  const update = (list, set, id, patch) => set(list.map(x => x.id === id ? { ...x, ...patch } : x))
  const done = orders.filter(o => o.status === 3)
  return (
    <section className="band" id="dapur">
      <button onClick={() => setOpen(!open)}>{open ? 'Tutup mode kedai' : 'Mode kedai'}</button>
      {open && <>
        <h2>Dapur</h2>
        <p>{orders.filter(o => o.status >= 0 && o.status < 3).length} pesanan aktif · {done.length} selesai · omzet {money(done.reduce((s, o) => s + o.total, 0))}</p>
        <div className="grid">{orders.map(o => (
          <article key={o.id}>
            <b>{o.id} · {o.name}</b>
            <small>{o.type} · {o.time}</small>
            {o.lines.map(l => <span key={l.name}>{l.qty}× {l.name}</span>)}
            {o.address && <small>Alamat: {o.address}</small>}
            {o.note && <small>Catatan: {o.note}</small>}
            <p><b>{o.status < 0 ? 'Dibatalkan' : steps[o.status]}</b>
              {o.status >= 0 && o.status < 3 && <span><button onClick={() => update(orders, setOrders, o.id, { status: o.status + 1 })}>{steps[o.status + 1]}</button> <button onClick={() => update(orders, setOrders, o.id, { status: -1 })}>Batal</button></span>}
            </p>
          </article>
        ))}</div>
        <h3>Balas ulasan</h3>
        {reviews.map(r => (
          <label key={r.id}>{r.name} ({r.rating} ★): {r.text}
            <input placeholder="Tulis balasan" value={r.reply} onChange={e => update(reviews, setReviews, r.id, { reply: e.target.value })} />
          </label>
        ))}
      </>}
    </section>
  )
}

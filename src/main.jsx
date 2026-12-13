import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import Stage from './Stage.jsx'
import { rows, menu, addons } from './data.js'
import rolls from './assets/rolls.glb'
import poster from './assets/poster.webp'
import './style.css'

gsap.registerPlugin(ScrollTrigger)

const about = {
  burger: ['A classic favorite, made your way', 'Roti, patty, sayuran, keju, dan saus dalam setiap gigitan.', '#ff5a14', '#161512'],
  wrap: ['A taste full of character', 'Cita rasa khas bersentuhan Timur Tengah.', '#17452f', '#faf0dc'],
  pizza: ['Share more, enjoy more', 'Pilihan topping yang cocok untuk berbagi.', '#f2b33d', '#161512'],
  rolls: ['Small bites, big flavors', 'Praktis, nikmat, dan mudah disantap.', '#c9301c', '#faf0dc'],
  soda: ['Refresh your day', 'Pelengkap yang tepat untuk setiap hidangan.', '#1d3fbb', '#faf0dc']
}

const principles = rows('Variety in every choice|Berbagai kategori hidangan untuk setiap selera, suasana hati, dan kebutuhan.;Customize your own taste|Tentukan kombinasi sendiri. Pesananmu tidak harus sama dengan orang lain.;Every bite, every moment|Makanan menyatukan orang, memancing obrolan, dan menghadirkan bahagia sederhana.')

const reasons = rows('Diverse food selection|Beragam makanan dan minuman dalam satu tempat.;Personalized experience|Kustomisasi hidangan sesuai selera.;Casual & friendly|Konsep santai untuk semua kalangan.;Affordable & accessible|Harga yang bersahabat.;Convenient ordering|Takeaway dan delivery sesuai ketersediaan layanan.')

const mission = 'Menghadirkan beragam makanan dan minuman untuk berbagai preferensi.;Mengembangkan kustomisasi agar pengalaman lebih personal.;Menjaga konsistensi kualitas produk dan pelayanan.;Menciptakan pemesanan yang mudah, praktis, dan nyaman.;Terus berinovasi dalam menu, rasa, dan pengalaman pelanggan.'.split(';')

const mains = menu.filter(c => c.id !== 'soda').flatMap(c => c.items)
const drinks = menu.find(c => c.id === 'soda').items
let lenis
const go = to => lenis ? lenis.scrollTo(to, { duration: 1.4 }) : typeof to === 'number' ? scrollTo(0, to) : document.querySelector(to).scrollIntoView()

function Builder() {
  const [main, setMain] = useState(0)
  const [extras, setExtras] = useState([])
  const [drink, setDrink] = useState(-1)
  const picked = [mains[main], ...addons.filter(a => extras.includes(a[0])), ...(drink < 0 ? [] : [drinks[drink]])]
  const total = picked.reduce((sum, p) => sum + Number(p[1]), 0)
  const toggle = n => setExtras(e => e.includes(n) ? e.filter(x => x !== n) : [...e, n])
  return (
    <section className="builder" id="racik">
      <div>
        <h2>Your food, your style, your rules</h2>
        <label>Hidangan utama
          <select value={main} onChange={e => setMain(Number(e.target.value))}>
            {mains.map((m, i) => <option key={m[0]} value={i}>{m[0]}</option>)}
          </select>
        </label>
        <h3>Add-ons</h3>
        <div className="chips">{addons.map(([n]) => <button key={n} aria-pressed={extras.includes(n)} onClick={() => toggle(n)}>{n}</button>)}</div>
        <h3>Minuman</h3>
        <div className="chips">{drinks.map(([n], i) => <button key={n} aria-pressed={drink === i} onClick={() => setDrink(drink === i ? -1 : i)}>{n}</button>)}</div>
      </div>
      <output className="ticket">
        <h3>Racikanmu</h3>
        {picked.map(([n, p]) => <p key={n}><span>{n}</span><span>${p}</span></p>)}
        <p className="total"><span>Total</span><span>${total.toFixed(2)}</span></p>
      </output>
    </section>
  )
}

function App() {
  const root = useRef()
  const [index, setIndex] = useState(0)
  const cat = menu[index]
  const [tag, desc, bg, fg] = about[cat.id]

  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let tick
    if (!still) {
      lenis = new Lenis()
      lenis.on('scroll', ScrollTrigger.update)
      tick = t => lenis.raf(t * 1000)
      gsap.ticker.add(tick)
    }
    const ctx = gsap.context(() => {
      ScrollTrigger.create({ trigger: '.show', start: 'top top', end: 'bottom bottom', onUpdate: s => setIndex(Math.min(menu.length - 1, Math.floor(s.progress * menu.length))) })
      gsap.to('.bar', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } })
      if (still) {
        gsap.set('.loader', { display: 'none' })
        return
      }
      const count = { n: 0 }
      gsap.timeline()
        .to(count, { n: 100, duration: 1.4, ease: 'power2.inOut', onUpdate: () => { document.querySelector('.loader b').textContent = Math.round(count.n) } })
        .to('.loader', { yPercent: -100, duration: 0.8, ease: 'power4.inOut' })
        .from('.hero h1 i', { yPercent: 120, rotate: 10, stagger: 0.04, duration: 0.9, ease: 'back.out(1.6)' }, '-=0.3')
        .from('.hero p, .hero button', { opacity: 0, y: 30, stagger: 0.1 }, '-=0.5')
      gsap.to('.hero h1', { scale: 0.8, opacity: 0.1, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
      gsap.fromTo('.manifesto span', { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.manifesto', start: 'top 75%', end: 'bottom 60%', scrub: true } })
      const strip = gsap.to('.marquee div', { xPercent: -50, duration: 20, ease: 'none', repeat: -1 })
      ScrollTrigger.create({ onUpdate: s => gsap.fromTo(strip, { timeScale: 1 + Math.min(Math.abs(s.getVelocity()) / 300, 6) }, { timeScale: 1, duration: 0.8, overwrite: true }) })
      gsap.matchMedia().add('(min-width: 801px)', () => {
        const track = document.querySelector('.track')
        const distance = () => track.scrollWidth - innerWidth
        gsap.to(track, { x: () => -distance(), ease: 'none', scrollTrigger: { trigger: '.story', pin: true, scrub: 1, end: () => '+=' + distance(), invalidateOnRefresh: true } })
      })
      gsap.utils.toArray('.rise').forEach(el => gsap.from(el, { x: -60, opacity: 0, duration: 0.7, scrollTrigger: { trigger: el, start: 'top 88%' } }))
    }, root)
    return () => {
      ctx.revert()
      if (lenis) {
        gsap.ticker.remove(tick)
        lenis.destroy()
      }
    }
  }, [])

  useEffect(() => {
    gsap.fromTo('.swap', { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.5, overwrite: true })
  }, [index])

  return (
    <div ref={root}>
      <div className="loader"><span>Kedai Rasa</span><b>0</b></div>
      <div className="bar" />
      <nav>
        <button onClick={() => go('#menu')}>Menu</button>
        <button onClick={() => go('#cerita')}>Cerita</button>
        <button onClick={() => go('#racik')}>Racik</button>
      </nav>
      <header className="hero">
        <h1>{['Kedai', 'Rasa'].map(w => <span key={w}>{[...w].map((c, i) => <i key={i}>{c}</i>)}</span>)}</h1>
        <p>Your taste, your choice, our passion.</p>
        <button className="cta" onClick={() => go('#menu')}>Jelajahi menu</button>
      </header>
      <p className="manifesto">{'Makanan bukan hanya soal mengenyangkan perut. Ia menciptakan pengalaman, menghadirkan kebahagiaan, dan menjadi bagian dari momen berharga sehari-hari.'.split(' ').map((w, i) => <span key={i}>{w} </span>)}</p>
      <section className="show" id="menu">
        <div className="pin" style={{ background: bg, color: fg }}>
          <div className="giant swap" key={cat.id}>{cat.title}</div>
          <div className="stage">
            <img className={cat.id === 'rolls' ? 'roll on' : 'roll'} src={rolls} alt="Salmon sushi rolls" />
            <Stage dish={cat.id === 'rolls' ? '' : cat.id} />
          </div>
          <article className="card">
            <h2 className="swap">{tag}</h2>
            <p className="swap desc">{desc}</p>
            <ul>{cat.items.map(([n, p, info]) => <li className="swap" key={n}><b>{n}</b><b>${p}</b>{info && <small>{info}</small>}</li>)}</ul>
          </article>
          <div className="tabs">{menu.map((c, i) => <button key={c.id} aria-pressed={i === index} onClick={() => go(document.querySelector('.show').offsetTop + (document.querySelector('.show').offsetHeight - innerHeight) * (i + 0.5) / menu.length)}>{c.title}</button>)}</div>
        </div>
      </section>
      <div className="marquee"><div>{'More choices ✳ More flavors ✳ More happiness ✳ '.repeat(6)}</div></div>
      <section className="story" id="cerita">
        <div className="track">
          <article>
            <h2>Cerita kami</h2>
            <p>Berawal dari gagasan sederhana: satu tempat kuliner dengan banyak pilihan, mudah, menyenangkan, dan untuk semua kalangan.</p>
            <p>Ada yang setia pada burger klasik, ada yang mencari shawarma, ada yang ingin pizza ramai-ramai. Di sini tidak perlu voting.</p>
          </article>
          {principles.map(([t, d], i) => <article key={t} className="principle"><b>{i + 1}</b><h3>{t}</h3><p>{d}</p></article>)}
        </div>
      </section>
      <Builder />
      <section className="band">
        <h2>Kenapa Kedai Rasa?</h2>
        <dl>{reasons.map(([t, d]) => <div className="rise" key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      </section>
      <section className="band green">
        <h2>Visi & misi</h2>
        <p className="vision">Menjadi brand kuliner yang dikenal lewat keberagaman pilihan, kreativitas rasa, dan pengalaman bersantap yang menyenangkan serta relevan bagi berbagai kalangan.</p>
        <ol>{mission.map(m => <li className="rise" key={m}>{m}</li>)}</ol>
        <p>Komitmen kami: pelayanan ramah, menu yang terus berkembang, dan telinga yang terbuka untuk setiap masukan.</p>
        <details onToggle={() => ScrollTrigger.refresh()}><summary>Lihat poster menu lengkap</summary><img src={poster} alt="Poster menu Kedai Rasa" /></details>
      </section>
      <footer className="band orange">
        <h2 className="shout">Come hungry, leave happy!</h2>
        <small>Model 3D dari Sketchfab, dioptimasi untuk web: “Back Yard Burgers - Classic Burger” oleh Ehsan Abbasi (CC BY-SA 4.0), “Pizza” oleh erebus3d (CC BY 4.0), “Durum Wrap” oleh MurkyVulture8055 dan “Stylized Drinks Soda” oleh Agustín Hönnun (Sketchfab Standard).</small>
      </footer>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)

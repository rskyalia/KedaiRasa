import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import gsap from 'gsap'
import burger from './assets/burger.glb?inline'
import wrap from './assets/wrap.glb?inline'
import pizza from './assets/pizza.glb?inline'
import rolls from './assets/rolls.glb?inline'
import soda from './assets/soda.glb?inline'

const files = { burger, wrap, pizza, rolls, soda }
const tilt = { burger: 0.05, wrap: 0.1, pizza: 0.7, rolls: 0.05, soda: 0.05 }

export default function Stage({ dish }) {
  const host = useRef()
  const world = useRef(null)
  const [state, setState] = useState('loading')

  useEffect(() => {
    const el = host.current
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      setState('failed')
      return
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    el.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)
    camera.position.set(0, 1.4, 7.4)
    camera.lookAt(0, 0, 0)
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a6a4a, 2.2))
    const sun = new THREE.DirectionalLight(0xffffff, 2)
    sun.position.set(3, 5, 4)
    scene.add(sun)
    const models = {}
    const spin = { y: 0, speed: 0.006 }
    world.current = { models, spin, current: null }

    window.createImageBitmap = undefined
    const loader = new GLTFLoader()
    let alive = true
    Object.entries(files).forEach(async ([name, url]) => {
      try {
        const bytes = Uint8Array.from(atob(url.split(',')[1]), c => c.charCodeAt(0))
        const gltf = await loader.parseAsync(bytes.buffer, '')
        if (!alive) return
        const box = new THREE.Box3().setFromObject(gltf.scene)
        const size = box.getSize(new THREE.Vector3())
        gltf.scene.position.sub(box.getCenter(new THREE.Vector3()))
        const holder = new THREE.Group()
        holder.add(gltf.scene)
        const pivot = new THREE.Group()
        pivot.add(holder)
        pivot.userData.scale = 3.1 / Math.max(size.x, size.y, size.z)
        pivot.scale.setScalar(pivot.userData.scale)
        pivot.rotation.x = tilt[name]
        pivot.visible = world.current.current === name
        models[name] = pivot
        scene.add(pivot)
        setState('ready')
      } catch {
        setState('failed')
      }
    })

    const resize = () => {
      renderer.setSize(el.clientWidth, el.clientHeight)
      camera.aspect = el.clientWidth / el.clientHeight
      camera.position.z = camera.aspect < 1 ? 7.4 / Math.max(camera.aspect, 0.7) : 7.4
      camera.updateProjectionMatrix()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(el)

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) spin.speed = 0
    let drag = null
    const down = e => { drag = e.clientX; el.setPointerCapture(e.pointerId) }
    const move = e => { if (drag !== null) { spin.y += (e.clientX - drag) * 0.01; drag = e.clientX } }
    const up = () => { drag = null }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)

    renderer.setAnimationLoop(() => {
      if (drag === null) spin.y += spin.speed
      const model = models[world.current.current]
      if (model) model.children[0].rotation.y = spin.y
      renderer.render(scene, camera)
    })

    return () => {
      alive = false
      renderer.setAnimationLoop(null)
      observer.disconnect()
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  useEffect(() => {
    const w = world.current
    if (!w) return
    w.current = dish
    Object.entries(w.models).forEach(([name, m]) => { m.visible = name === dish })
    const m = w.models[dish]
    if (!m) return
    const s = m.userData.scale
    gsap.fromTo(m.scale, { x: 0, y: 0, z: 0 }, { x: s, y: s, z: s, duration: 0.8, ease: 'back.out(1.6)', overwrite: true })
    gsap.fromTo(w.spin, { y: w.spin.y - Math.PI }, { y: w.spin.y, duration: 0.8, ease: 'power3.out' })
  }, [dish, state])

  return (
    <div className="canvas" ref={host} style={{ visibility: dish ? 'visible' : 'hidden' }}>
      {state === 'loading' && <p className="note">Sedang dimasak…</p>}
      {state === 'failed' && <p className="note">Model 3D tidak bisa dimuat. Coba muat ulang atau gunakan browser lain.</p>}
    </div>
  )
}

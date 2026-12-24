import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { KEY, makeBlankKey } from './parts'

const FOV = 26
const COLORS = ['#062745', '#20abe2', '#ffffff'] // back to front, for a blue field
const MISS = '#ea5a4a'
const MISSED = 0.34 // a missed round leaves a stub

const Y = new THREE.Vector3(0, 1, 0)
const Z = new THREE.Vector3(0, 0, 1)

/** The visitor's own key. `setCuts([true, false, null])`: cut, missed, not answered yet. */
export function createBlank(canvas, { still }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 5000)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const env = pmrem.fromScene(room, 0.04)
  pmrem.dispose()
  scene.environment = env.texture
  scene.environmentIntensity = 0.6
  const sun = new THREE.DirectionalLight('#ffffff', 2.2)
  sun.position.set(-160, 260, 420)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -200, right: 200, top: 200, bottom: -200, near: 10, far: 1000 })
  sun.shadow.normalBias = 0.6
  scene.add(sun)

  const { group: key, teeth } = makeBlankKey(COLORS)
  // Turn it around the middle of the key, not the top of the P.
  const mid = new THREE.Vector3(-22, KEY.length / 2, 0)
  key.position.copy(mid)
  const pivot = new THREE.Group()
  pivot.add(key)
  scene.add(pivot)

  /* filings that fly off when a tooth is cut */
  const N = 26
  const chips = new THREE.InstancedMesh(new THREE.BoxGeometry(3.4, 3.4, 1.4), new THREE.MeshStandardMaterial({ roughness: 0.4 }), N)
  chips.frustumCulled = false
  chips.visible = false
  const flights = Array.from({ length: N }, (_, i) => {
    chips.setColorAt(i, new THREE.Color(COLORS[1 + (i % 2)]))
    return { from: new THREE.Vector3(), v: new THREE.Vector3(), spin: new THREE.Vector3() }
  })
  key.add(chips)

  const goals = [0, 0, 0]
  const grown = [0, 0, 0]
  const speed = [0, 0, 0]
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 }
  let flat = false // lies on its side on small screens
  let cutAt = -1e9
  let cutIndex = 0

  function resize() {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    flat = camera.aspect > 1.15
    const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
    const [kw, kh] = flat ? [285, 205] : [170, 300]
    camera.position.z = Math.max(kh / 2 / tan, kw / 2 / tan / camera.aspect)
    camera.updateProjectionMatrix()
  }

  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const e = new THREE.Euler()
  const p = new THREE.Vector3()
  const one = new THREE.Vector3()
  const lean = new THREE.Quaternion()

  function draw(now, dt) {
    const t = now / 1000
    mouse.sx += (mouse.x - mouse.sx) * Math.min(1, dt * 5)
    mouse.sy += (mouse.y - mouse.sy) * Math.min(1, dt * 5)
    const since = (now - cutAt) / 1000

    teeth.forEach((tooth, i) => {
      if (still) grown[i] = goals[i]
      else if (i !== cutIndex || since > 0.45) {
        speed[i] += ((goals[i] - grown[i]) * 190 - speed[i] * 15) * dt
        grown[i] += speed[i] * dt
      }
      tooth.scale.x = Math.max(0.001, grown[i])
      tooth.visible = grown[i] > 0.01
    })

    // One full turn on its own axis for every cut, slowing to a stop.
    const turn = still ? 1 : Math.min(1, since / 1.3)
    const spin = (1 - (1 - turn) ** 3) * Math.PI * 2
    const sway = still ? 0 : Math.sin(t * 0.8) * 0.08
    if (flat) lean.setFromAxisAngle(Z, Math.PI / 2 - 0.06)
    else lean.setFromAxisAngle(Z, -0.16)
    e.set(0.16 + mouse.sy * 0.16, 0.5 + sway + mouse.sx * 0.35, 0)
    pivot.quaternion.setFromEuler(flat ? e.set(-0.34 + sway, 0.18, 0) : e).multiply(lean).multiply(q.setFromAxisAngle(Y, spin))
    pivot.position.y = still ? 0 : Math.sin(t * 1.1) * 3

    const fly = since - 0.45
    chips.visible = !still && goals[cutIndex] === 1 && fly > 0 && fly < 1.1
    if (chips.visible) {
      flights.forEach((f, i) => {
        p.copy(f.v).multiplyScalar(fly).add(f.from)
        p.y -= 190 * fly * fly
        q.setFromEuler(e.set(f.spin.x * fly, f.spin.y * fly, f.spin.z * fly))
        chips.setMatrixAt(i, m.compose(p, q, one.setScalar(Math.max(0, 1 - fly / 1.1))))
      })
      chips.instanceMatrix.needsUpdate = true
    }
    renderer.render(scene, camera)
  }

  let raf = 0
  let prev = 0
  let running = false
  const tick = (now) => {
    draw(now, Math.min(0.033, (now - prev) / 1000))
    prev = now
    if (running && !still) raf = requestAnimationFrame(tick)
  }
  const observer = new ResizeObserver(() => {
    resize()
    draw(performance.now(), 0)
  })
  observer.observe(canvas)
  resize()

  return {
    setCuts(cuts) {
      cuts.forEach((c, i) => {
        const goal = c == null ? 0 : c ? 1 : MISSED
        if (goal === goals[i]) return
        goals[i] = goal
        cutIndex = i
        cutAt = performance.now()
        teeth[i].children.forEach((layer, j) => layer.material.color.set(c ? COLORS[j] : MISS))
        for (const f of flights) {
          f.from.set(24 + Math.random() * 30, teeth[i].userData.y + (Math.random() - 0.5) * 14, (Math.random() - 0.5) * KEY.thick)
          f.v.set(40 + Math.random() * 130, 30 + Math.random() * 130, (Math.random() - 0.5) * 160)
          f.spin.set(Math.random() * 14, Math.random() * 14, Math.random() * 14)
        }
      })
      if (still) draw(performance.now(), 0)
    },
    setMouse(x, y) {
      mouse.x = x
      mouse.y = y
    },
    setRunning(on) {
      if (on === running) return
      running = on
      cancelAnimationFrame(raf)
      if (on) {
        prev = performance.now()
        raf = requestAnimationFrame(tick)
      }
    },
    dispose() {
      running = false
      cancelAnimationFrame(raf)
      observer.disconnect()
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.dispose()
      })
      chips.dispose()
      room.dispose()
      env.dispose()
      renderer.dispose()
    },
  }
}

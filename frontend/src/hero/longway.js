import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { KEY, makeKey } from './parts'
import { PAPER_RATIO, pageGeometry, questionSheet, roughSheets } from './paper'

const FOV = 32
const VIEW = 10 // world units from top to bottom of the screen
const FAR = VIEW / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2))
const SHEETS = 80

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const span = (p, a, b) => {
  const t = clamp01((p - a) / (b - a))
  return t * t * (3 - 2 * t)
}

const Y = new THREE.Vector3(0, 1, 0)
// Lying on its side, shaft first, teeth up.
const SWEEP = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.42, -0.3, Math.PI / 2 + 0.12))

/** Beats of the section, as fractions of its scroll. Shared with the copy that sits behind the paper. */
export const BEATS = { write: [0.02, 0.32], storm: [0.2, 0.5], covered: 0.55, sweep: [0.6, 0.8] }

/**
 * The canvas is transparent and lies over the page. Paper buries the "long way" copy, the copy is
 * swapped while nobody can see it, and the key clears the paper off the answer.
 */
export function createLongWay(canvas, { onFrame }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 80)
  camera.position.z = FAR
  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const env = pmrem.fromScene(room, 0.04)
  pmrem.dispose()
  scene.environment = env.texture
  scene.environmentIntensity = 0.5
  const sun = new THREE.DirectionalLight('#ffffff', 2.5)
  sun.position.set(-7, 10, 18)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = 5
  sun.shadow.normalBias = 0.05
  scene.add(sun)

  const paper = (map) => new THREE.MeshStandardMaterial({ map, color: '#ffffff', roughness: 0.92, side: THREE.DoubleSide, envMapIntensity: 0.8 })

  /* ---- the question ---- */
  const question = questionSheet()
  const sheet = new THREE.Mesh(pageGeometry(0.1), paper(question.map))
  sheet.castShadow = sheet.receiveShadow = true
  scene.add(sheet)

  /* ---- a pencil, tip at the origin ---- */
  const pencil = new THREE.Group()
  const solid = (geo, color, y) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.45, flatShading: true }))
    m.position.y = y
    m.castShadow = true
    pencil.add(m)
  }
  solid(new THREE.ConeGeometry(0.045, 0.13, 6).rotateX(Math.PI), '#062745', 0.065)
  solid(new THREE.CylinderGeometry(0.15, 0.045, 0.3, 6), '#f3d9b1', 0.28)
  solid(new THREE.CylinderGeometry(0.15, 0.15, 2.7, 6), '#0976bb', 1.78)
  solid(new THREE.CylinderGeometry(0.155, 0.155, 0.16, 12), '#c9d6e3', 3.2)
  solid(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 12), '#ea5a4a', 3.4)
  pencil.rotation.set(0.75, 0, -0.55)
  scene.add(pencil)

  /* ---- the storm ---- */
  let seed = 11
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const both = () => rnd() * 2 - 1
  const kinds = roughSheets()
  const per = Math.ceil(SHEETS / kinds.length)
  const piles = kinds.map((map, k) => {
    const m = new THREE.InstancedMesh(pageGeometry([0.22, -0.16, 0.3, 0.12, -0.24][k]), paper(map), per)
    m.castShadow = m.receiveShadow = true
    m.frustumCulled = false
    scene.add(m)
    return m
  })
  const COLS = 8
  const ROWS = 5
  const spots = []
  // Two passes over a loose grid leave no gaps. Later sheets land nearer the question, so it goes last.
  for (let pass = 0; pass < 2; pass++)
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++)
        spots.push({
          u: ((c + 0.5 + (pass ? 0.5 : 0)) / COLS) * 2 - 1 + both() * 0.05,
          v: ((r + 0.5 + (pass ? 0.5 : 0)) / ROWS) * 2 - 1 + both() * 0.08,
          pass,
        })
  spots.sort((a, b) => a.pass - b.pass || Math.abs(b.u - 0.45) + rnd() * 0.9 - (Math.abs(a.u - 0.45) + rnd() * 0.9))
  const sheets = spots.slice(0, SHEETS).map((s, i) => {
    const turn = rnd() * Math.PI * 2
    return {
      ...s,
      z: 0.5 + i * 0.03,
      from: new THREE.Vector3(Math.cos(turn) * 17, Math.sin(turn) * 12, 4 + rnd() * 6),
      tilt: new THREE.Euler(both() * 0.16, both() * 0.16, both() * 0.42),
      spin: new THREE.Vector3(both() * 5, both() * 5, both() * 3),
      hover: rnd(),
      at: (i / SHEETS) ** 0.62, // a few at first, then a flood
      out: new THREE.Vector3(5 + rnd() * 9, 0, 3 + rnd() * 9),
      up: rnd(),
    }
  })

  const { group: key, morph } = makeKey()
  morph(1, 1)
  key.position.y = KEY.length / 2
  const sweeper = new THREE.Group()
  sweeper.add(key)
  scene.add(sweeper)

  /* ---- layout ---- */
  let W = 0
  let size = 1 // height of a rough sheet
  const home = new THREE.Vector3()
  let homeSize = 1
  function resize() {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, w * h > 2.2e6 ? 1.5 : 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    W = VIEW * camera.aspect
    const tall = camera.aspect < 0.95
    const gutter = Math.min(56, Math.max(16, w * 0.04)) * (VIEW / h)
    homeSize = tall ? Math.min(6.7, (W - gutter * 2) / PAPER_RATIO) : Math.min(8.3, (W * 0.5) / PAPER_RATIO)
    home.set(tall ? 0 : W / 2 - gutter - (homeSize * PAPER_RATIO) / 2 - W * 0.02, tall ? -4.7 + homeSize / 2 : -0.45, 0)
    size = Math.max(3.6, W * 0.235)
    const reach = Math.max(W / 2, VIEW / 2) + 2
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 50 })
    sun.shadow.camera.updateProjectionMatrix()
  }

  /* ---- one frame ---- */
  const m = new THREE.Matrix4()
  const pos = new THREE.Vector3()
  const quat = new THREE.Quaternion()
  const spin = new THREE.Quaternion()
  const euler = new THREE.Euler()
  const scale = new THREE.Vector3()
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 }
  const slots = kinds.map(() => 0)

  function pose(p, time) {
    camera.position.set(mouse.sx * 0.45, -mouse.sy * 0.3, FAR)
    camera.lookAt(0, 0, 0)

    // Everything stops moving once the page is full, until the key arrives.
    const alive = 1 - span(p, 0.5, 0.55)
    const lift = span(p, 0.5, 0.58)
    const sweep = clamp01((p - BEATS.sweep[0]) / (BEATS.sweep[1] - BEATS.sweep[0]))
    const keyLength = Math.min(9, W * 0.8)
    const keyX = -W / 2 - keyLength * 0.75 + sweep * (W + keyLength * 1.6)

    /* how far each sheet has been blown: 0 at rest, 1 gone. x is where the sheet sits */
    const blown = (x) => clamp01((keyX + keyLength * 0.3 - x) / (W * 0.42 + 2))

    /* question sheet and pencil */
    const gone = blown(home.x - 1) ** 1.5
    sheet.position.copy(home)
    sheet.position.x += gone * 9
    sheet.position.y += Math.sin(time * 0.9) * 0.05 * alive - gone * 12
    sheet.position.z = gone * 7
    sheet.rotation.set(gone * 2 + mouse.sy * 0.04, -0.07 + mouse.sx * 0.06 + gone * 1.4, -0.035 + gone * 1.8)
    sheet.scale.setScalar(homeSize)
    sheet.visible = gone < 1
    const done = clamp01((p - BEATS.write[0]) / (BEATS.write[1] - BEATS.write[0]))
    const tip = question.write(Math.round(done * question.total))
    pos.set((tip.x / question.width - 0.5) * PAPER_RATIO, 0.5 - tip.y / question.height, 0.012)
    sheet.updateMatrixWorld()
    pencil.position.copy(pos).applyMatrix4(sheet.matrixWorld)
    const wiggle = done > 0 && done < 1 ? 1 : 0
    pencil.position.y += Math.sin(done * question.total * 2.1) * 0.05 * wiggle
    const away = span(p, 0.32, 0.4)
    pencil.position.x += away * 14
    pencil.position.y += away * 5
    pencil.position.z += away * 5
    pencil.visible = away < 1

    /* rough sheets */
    slots.fill(0)
    sheets.forEach((s, i) => {
      const k = i % kinds.length
      const start = BEATS.storm[0] + s.at * (BEATS.storm[1] - BEATS.storm[0]) * 0.86
      const t = clamp01((p - start) / 0.075)
      const n = slots[k]++
      const x = s.u * (W / 2 + 0.4)
      const y = s.v * (VIEW / 2 + 0.3)
      const b = blown(x)
      if (t <= 0 || b >= 1) {
        piles[k].setMatrixAt(n, m.makeScale(0, 0, 0))
        return
      }
      const e = 1 - (1 - t) ** 3
      const r = 1 - e
      const g = b ** 1.6
      pos.set(x + s.from.x * r, y + s.from.y * r, s.z + s.from.z * r + s.hover * 1.1 * lift)
      pos.x += s.out.x * g
      pos.y += (y > 0 ? 1 : -1) * (9 + s.up * 6) * g
      pos.z += s.out.z * g
      const flutter = Math.sin(time * 2 + i) * 0.02 * alive
      euler.set(
        s.tilt.x * (1 + lift) + s.spin.x * (r + g * 0.7) + flutter,
        s.tilt.y * (1 + lift) + s.spin.y * (r + g * 0.7),
        s.tilt.z + s.spin.z * (r + g * 0.6),
      )
      piles[k].setMatrixAt(n, m.compose(pos, quat.setFromEuler(euler), scale.setScalar(size)))
    })
    for (const pile of piles) pile.instanceMatrix.needsUpdate = true

    /* key */
    sweeper.visible = sweep > 0 && sweep < 1
    sweeper.position.set(keyX, -0.6 + Math.sin(sweep * Math.PI) * 1.1, 5.2)
    sweeper.quaternion.copy(SWEEP).multiply(spin.setFromAxisAngle(Y, (sweep - 0.5) * 1.5))
    sweeper.scale.setScalar((keyLength / KEY.length) * 0.7) // it is nearer the camera than the paper
  }

  /* ---- loop ---- */
  let raf = 0
  let target = 0
  let p = 0
  let prev = 0
  let running = false
  let cleared = false // the last frame drawn was empty, so there is nothing to redraw
  function draw(now) {
    const dt = Math.min(0.05, (now - prev) / 1000 || 0.016)
    prev = now
    const k = 1 - Math.exp(-dt * 9)
    p = Math.abs(target - p) < 1e-5 ? target : p + (target - p) * k
    mouse.sx += (mouse.x - mouse.sx) * k * 0.5
    mouse.sy += (mouse.y - mouse.sy) * k * 0.5
    const empty = p > BEATS.sweep[1] + 0.02
    if (empty && cleared) return
    cleared = empty
    pose(p, now / 1000)
    renderer.render(scene, camera)
    onFrame(p)
  }
  const tick = (now) => {
    if (!running) return
    draw(now)
    raf = requestAnimationFrame(tick)
  }
  const observer = new ResizeObserver(() => {
    resize()
    cleared = false
    if (running) draw(performance.now())
  })
  observer.observe(canvas)
  resize()
  // Build every shader and upload every page now, not in the middle of a scroll.
  pose(0.7, 0)
  sweeper.visible = sheet.visible = pencil.visible = true
  renderer.render(scene, camera)

  return {
    setProgress(v) {
      target = v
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
        p = target
        cleared = false
        raf = requestAnimationFrame(tick)
      }
    },
    dispose() {
      running = false
      cancelAnimationFrame(raf)
      observer.disconnect()
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.map?.dispose()
        o.material?.dispose()
        if (o.isInstancedMesh) o.dispose()
      })
      room.dispose()
      env.dispose()
      renderer.dispose()
    },
  }
}

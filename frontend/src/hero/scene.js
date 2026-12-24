import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { KEY, LOCK_UNIT, RING, disposeGlyphs, layoutTitle, makeKey, makeLock } from './parts'
import { makePuffs, makeSky } from './sky'

const FOV = 32
const VIEW = 10 // the wall is this many units tall on screen at rest
const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
const FAR = VIEW / 2 / TAN

const WIDE = ['A key to', 'unlock your', 'cherished dreams.']
const TALL = ['A key to', 'unlock', 'your', 'cherished', 'dreams.']

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const lerp = (a, b, t) => a + (b - a) * t
/** Eased 0 to 1 while p goes from a to b. */
const span = (p, a, b) => {
  const t = clamp01((p - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const outBack = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2

const X = new THREE.Vector3(1, 0, 0)
const Y = new THREE.Vector3(0, 1, 0)
const Z = new THREE.Vector3(0, 0, 1)
const LOGO_POSE = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3, 0.55, -0.1))
// Leaning so the shaft points at the lock.
const REST_POSE = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.22, 0.5, -0.72))
// Shaft pointing into the wall, teeth down.
const IN_POSE = new THREE.Quaternion().setFromAxisAngle(Z, -Math.PI / 2).multiply(new THREE.Quaternion().setFromAxisAngle(X, Math.PI / 2))

/**
 * The whole hero is one function of scroll:
 *   0.00  the headline on a wall, the key in front of it
 *   0.36  the camera is at the "o", the key at its keyhole
 *   0.46  key in     0.56  key turned     0.72  the "o" has swung open
 *   0.80  through it, into the sky        1.00  the key is the logo again
 */
export function createScene(canvas, { logos, still, onFrame }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.02, 400)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const env = pmrem.fromScene(room, 0.04)
  scene.environment = env.texture
  scene.environmentIntensity = 0.55
  pmrem.dispose()

  const sun = new THREE.DirectionalLight('#ffffff', 2.3)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = 5
  sun.shadow.normalBias = 0.02
  scene.add(sun, sun.target)

  /* ---- the wall, the letters, the lock ---- */
  const wallMat = new THREE.MeshStandardMaterial({ color: '#e6f1fa', roughness: 0.95 })
  const inkMat = new THREE.MeshStandardMaterial({ color: '#062745', roughness: 0.9, envMapIntensity: 0.35 })
  const plugMat = new THREE.MeshStandardMaterial({ color: '#f4f9fd', roughness: 0.4 })
  const tunnelMat = new THREE.MeshStandardMaterial({ color: '#20abe2', roughness: 0.6, side: THREE.BackSide })

  const board = new THREE.Group() // scaled so 1 unit = 1 em
  scene.add(board)
  const { door, plug } = makeLock(inkMat, plugMat)
  const hinge = new THREE.Group()
  hinge.add(door)
  door.position.x = 1
  scene.add(hinge)
  const tunnel = new THREE.Mesh(new THREE.CylinderGeometry(1.004, 1.004, 0.5, 96, 1, true).rotateX(Math.PI / 2), tunnelMat)
  tunnel.position.z = -0.25
  const tunnelHolder = new THREE.Group()
  tunnelHolder.add(tunnel)
  scene.add(tunnelHolder)
  const wall = new THREE.Mesh(new THREE.BufferGeometry(), wallMat)
  wall.receiveShadow = true
  board.add(wall)

  const { group: key, morph } = makeKey()
  scene.add(key)

  /* ---- the other side ---- */
  const beyond = new THREE.Group()
  scene.add(beyond)
  const sky = makeSky()
  scene.add(sky)
  const puffs = makePuffs([
    [-5, -3.4, -8, 7, 1],
    [4.6, -3.2, -9, 7, 1],
    [4.6, -1.5, -27, 19, 1],
    [-12, 0.4, -38, 16, 0.9],
    [-9, -6.4, -26, 20, 1],
    [12, -6.2, -25, 20, 1],
    [0, -8.4, -30, 32, 1],
    [-20, -7, -40, 34, 1],
    [22, -7, -40, 34, 1],
  ])
  beyond.add(puffs)

  const cards = new THREE.Group()
  beyond.add(cards)
  const loader = new THREE.TextureLoader()
  const cardGeo = roundedCard(2.5, 1.5, 0.26)
  const cardMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 })
  let dead = false
  logos.forEach((src, i) => {
    const card = new THREE.Group()
    card.add(new THREE.Mesh(cardGeo, cardMat))
    loader.load(src, (map) => {
      if (dead) return map.dispose()
      map.colorSpace = THREE.SRGBColorSpace
      map.anisotropy = 8
      renderer.initTexture(map)
      const ratio = map.image.width / map.image.height
      const w = Math.min(1.8, 0.95 * ratio)
      const face = new THREE.Mesh(
        new THREE.PlaneGeometry(w, w / ratio),
        new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false }),
      )
      face.position.z = 0.09
      card.add(face)
    })
    card.userData.seed = i * 1.7
    cards.add(card)
  })

  /* ---- layout ---- */
  let W = 0
  let R = 1 // lock radius in world units
  let tall = false
  let title = null
  const lockAt = new THREE.Vector3()
  const restPos = new THREE.Vector3()
  let restScale = 1
  let nearDist = 1

  function resize() {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    const px = VIEW / h
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, w * h > 2.2e6 ? 1.5 : 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    W = VIEW * camera.aspect
    tall = camera.aspect < 0.95

    if (title) board.remove(title.group)
    title = layoutTitle(tall ? TALL : WIDE, inkMat)
    board.add(title.group)
    const gutter = Math.min(56, Math.max(16, w * 0.04)) * px
    const top = (tall ? 92 : 104) * px
    const bottom = (tall ? 236 : 138) * px
    const size = Math.min((W - gutter * 2) / title.width, (VIEW - top - bottom) / title.height)
    const slack = VIEW - top - bottom - size * title.height
    board.scale.setScalar(size)
    board.position.set(-W / 2 + gutter, VIEW / 2 - top - slack * 0.5, 0)

    R = RING * size
    lockAt.set(board.position.x + title.lock.x * size, board.position.y + title.lock.y * size, 0)
    hinge.scale.setScalar(R)
    hinge.position.set(lockAt.x - R, lockAt.y, 0)
    tunnelHolder.scale.setScalar(R)
    tunnelHolder.position.copy(lockAt)

    const face = new THREE.Shape()
    face.moveTo(-20, -20)
    face.lineTo(30, -20)
    face.lineTo(30, 20)
    face.lineTo(-20, 20)
    face.closePath()
    face.holes.push(new THREE.Path().absarc(title.lock.x, title.lock.y, RING * 1.003, 0, Math.PI * 2, true))
    wall.geometry.dispose()
    wall.geometry = new THREE.ShapeGeometry(face, 96)

    // The key hangs in the space the shorter lines leave on the right.
    if (tall) {
      // Upright, beside "unlock" and "your".
      const row = size * 0.86
      const right = W / 2 - gutter
      const free = right - (board.position.x + title.lockRow * size)
      restScale = Math.min((row * 1.95) / KEY.length, free / 142)
      restPos.set(right - restScale * 92, lockAt.y + row * 0.3, 0.6)
    } else {
      restScale = Math.min(4.7, size * 1.95) / KEY.length
      const free = board.position.x + title.width * size
      restPos.set(Math.min(W / 2 - gutter - 2.1, free - 1.75), board.position.y - size * 0.18, 2)
    }
    nearDist = R * 9.5 * Math.max(1, 1.05 / camera.aspect)

    // Spread the cards to the shape of the screen.
    const sx = tall ? Math.max(1, camera.aspect / 0.5) : Math.min(1.15, camera.aspect / 1.78)
    const spots = tall ? [
      [-1.5, 3, -24], [-1.6, 1.3, -24], [1.6, 3.7, -25], [1.5, -1.2, -24], [-3.2, 4.8, -28], [-1.5, -0.9, -24],
      [0, 5.4, -28], [3, 5.6, -30], [-1.2, 7, -31], [3.6, 0.6, -30],
    ] : [
      [-5.6, 2.5, -21], [-1.4, 2.7, -25], [8.6, 2.7, -24], [8, -0.5, -22], [-8.2, 0.1, -26], [-2.6, 0.3, -31],
      [1.6, 4.3, -33], [-6.6, 5.6, -35], [7.4, 5.4, -36], [8.2, -3.6, -24],
    ]
    cards.children.forEach((c, i) => {
      const [x, y, z] = spots[i % spots.length]
      c.position.set(x * sx, y, z)
      c.userData.y = y
      c.scale.setScalar(tall ? 0.62 : 1)
    })
    dirty = true
  }

  /* ---- one frame ---- */
  const cam = new THREE.Vector3()
  const look = new THREE.Vector3()
  const dir = new THREE.Vector3()
  const pos = new THREE.Vector3()
  const goal = new THREE.Vector3()
  const quat = new THREE.Quaternion()
  const spin = new THREE.Quaternion()
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 }

  function pose(p, time, intro) {
    /* camera: zoom to the lock, square up to it, go through */
    const zoom = span(p, 0.03, 0.36)
    const dist = FAR * (nearDist / FAR) ** zoom
    const rest = (dist - nearDist) / (FAR - nearDist) // 1 at rest, 0 at the lock
    const through = span(p, 0.64, 0.84)
    const side = span(p, 0.1, 0.34) * (1 - span(p, 0.55, 0.68))
    look.copy(lockAt).multiplyScalar(1 - rest)
    dir.set(-0.62 * side, 0.42 * side, 1).normalize()
    cam.copy(look).addScaledVector(dir, dist)
    const drift = span(p, 0.8, 1) * 2.5
    cam.z = lerp(cam.z, -4, through) - drift
    look.z = lerp(0, -24, through)
    const sway = rest + through * 0.8
    cam.x += mouse.sx * 0.5 * sway
    cam.y -= mouse.sy * 0.35 * sway
    camera.position.copy(cam)
    camera.lookAt(look)

    /* light follows, so shadows stay fine up close */
    const reach = Math.max(R * 4, dist * TAN * Math.max(1, camera.aspect) * 1.25)
    sun.target.position.copy(look).setZ(0)
    sun.position.copy(sun.target.position).add(goal.set(-9, 13, 21))
    const sc = sun.shadow.camera
    sc.left = sc.bottom = -reach
    sc.right = sc.top = reach
    sc.near = 1
    sc.far = 60
    sc.updateProjectionMatrix()

    /* lock */
    const turn = span(p, 0.47, 0.56)
    const open = span(p, 0.57, 0.74)
    plug.rotation.z = (-turn * Math.PI) / 2
    hinge.rotation.y = open * 1.95
    hinge.updateMatrixWorld()

    /* key: float, line up, go in, turn, ride the door, then lead the way */
    const inScale = LOCK_UNIT * R
    const enter = span(p, 0.36, 0.46)
    const t = 1 - rest
    let scale = restScale * (inScale / restScale) ** zoom
    pos.copy(lockAt).setZ(lerp(330, 158, enter) * inScale)
    pos.lerp(goal.copy(restPos).setY(restPos.y + Math.sin(time * 1.1) * 0.09), 1 - t)
    quat.copy(LOGO_POSE).slerp(REST_POSE, tall ? 0 : intro.lean)
    spin.setFromAxisAngle(Y, mouse.sx * 0.35 + Math.sin(time * 0.7) * 0.06 + (1 - intro.spin) * -5)
    quat.premultiply(spin)
    spin.setFromAxisAngle(X, mouse.sy * 0.22)
    quat.premultiply(spin)
    quat.slerp(IN_POSE, span(p, 0.08, 0.34))
    if (turn > 0) quat.premultiply(spin.setFromAxisAngle(Z, (-turn * Math.PI) / 2))
    if (open > 0) {
      pos.sub(hinge.position).applyQuaternion(hinge.quaternion).add(hinge.position)
      quat.premultiply(hinge.quaternion)
    }
    const away = span(p, 0.64, 0.86)
    if (away > 0) {
      goal.set(tall ? 0.05 : 2.7, tall ? 1.7 : 1.9, -17.5).add(lockAt)
      goal.y += Math.sin(time * 1.1) * 0.08 * away
      pos.lerp(goal, away)
      spin.setFromAxisAngle(Y, mouse.sx * 0.35 + (1 - away) * -1.1)
      quat.slerp(spin.multiply(LOGO_POSE), away)
      scale = lerp(scale, (tall ? 2.2 : 3.9) / KEY.pLength, away)
    }
    scale *= intro.scale
    key.position.copy(pos)
    key.quaternion.copy(quat)
    key.scale.setScalar(Math.max(1e-5, scale))
    const back = 1 - span(p, 0.84, 0.95) // teeth fold away: it was the P all along
    morph(intro.shaft * back, intro.teeth * back)

    /* the far side */
    const inside = p > 0.56
    beyond.visible = inside
    beyond.position.set(lockAt.x, lockAt.y, 0)
    sky.position.copy(camera.position)
    sky.material.uniforms.uTime.value = time
    sky.material.uniforms.uLift.value = (1 - through) * 0.5
    if (inside) {
      const arrive = span(p, 0.6, 0.95)
      for (const c of cards.children) {
        const s = c.userData.seed
        c.position.y = c.userData.y + Math.sin(time * 0.6 + s) * 0.14 - (1 - arrive) * 2.5
        c.rotation.set(Math.sin(time * 0.5 + s) * 0.07, Math.sin(time * 0.4 + s * 2) * 0.2 - c.position.x * 0.025, Math.sin(s * 3) * 0.06)
      }
    }
    // Once through, nothing behind the camera needs drawing.
    board.visible = tunnelHolder.visible = hinge.visible = camera.position.z > -R * 2.4
  }

  /* ---- loop ---- */
  let raf = 0
  let dirty = true
  let started = 0
  let target = 0
  let p = 0
  let prev = 0
  let running = false

  function introAt(now) {
    if (still) return { scale: 1, spin: 1, shaft: 1, teeth: 1, lean: 1 }
    const s = started ? (now - started) / 1000 : 0
    const land = clamp01(s / 1.3)
    return {
      scale: 1 - (1 - land) ** 4,
      spin: 1 - (1 - land) ** 4,
      shaft: s < 1.15 ? 0 : outBack(clamp01((s - 1.15) / 0.6)),
      lean: span(s, 1.1, 2),
      teeth: s < 1.6 ? 0 : outBack(clamp01((s - 1.6) / 0.5)),
    }
  }

  function draw(now) {
    const dt = Math.min(0.05, (now - prev) / 1000 || 0.016)
    prev = now
    const k = 1 - Math.exp(-dt * 9)
    p = still ? 0 : Math.abs(target - p) < 1e-5 ? target : p + (target - p) * k
    mouse.sx += (mouse.x - mouse.sx) * k * 0.5
    mouse.sy += (mouse.y - mouse.sy) * k * 0.5
    pose(p, still ? 0 : now / 1000, introAt(now))
    renderer.render(scene, camera)
    onFrame?.(p)
  }

  function tick(now) {
    if (!running) return
    if (!still || dirty) {
      dirty = false
      draw(now)
    }
    raf = requestAnimationFrame(tick)
  }

  const observer = new ResizeObserver(() => {
    resize()
    if (running) draw(performance.now())
  })
  observer.observe(canvas)
  resize()
  // Draw the far side once now, behind the preloader, so its shaders are ready when the door opens.
  if (!still) {
    pose(0.7, 0, introAt(0))
    renderer.render(scene, camera)
  }

  return {
    begin() {
      started ||= performance.now()
      dirty = true
    },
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
        dirty = true
        raf = requestAnimationFrame(tick)
      }
    },
    dispose() {
      dead = true
      running = false
      cancelAnimationFrame(raf)
      observer.disconnect()
      scene.traverse((o) => {
        o.geometry?.dispose()
        for (const m of [o.material].flat()) {
          m?.map?.dispose()
          m?.dispose()
        }
      })
      room.dispose()
      env.dispose()
      disposeGlyphs()
      renderer.dispose()
    },
  }
}

function roundedCard(w, h, r) {
  const s = new THREE.Shape()
  const x = w / 2
  const y = h / 2
  s.moveTo(-x + r, -y)
  s.lineTo(x - r, -y)
  s.quadraticCurveTo(x, -y, x, -y + r)
  s.lineTo(x, y - r)
  s.quadraticCurveTo(x, y, x - r, y)
  s.lineTo(-x + r, y)
  s.quadraticCurveTo(-x, y, -x, y - r)
  s.lineTo(-x, -y + r)
  s.quadraticCurveTo(-x, -y, -x + r, -y)
  return new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 10 }).translate(0, 0, -0.06)
}

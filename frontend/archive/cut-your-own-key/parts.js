import * as THREE from 'three'
import { GLYPHS, UPM } from './glyphs'

/* ---------- letters ---------- */

const EXTRUDE = 0.03 // em
export const RING = 0.29 // the lock's radius, em. It stands in for the "o" in "unlock".
const RING_ADVANCE = RING * 2 + 0.045
const LINE = 0.86

/** Reads the small set of commands fontTools writes: M L H V Q Z, absolute, with implicit repeats. */
function toShapes(d) {
  const path = new THREE.ShapePath()
  let x = 0
  let y = 0
  for (const [, cmd, rest] of d.matchAll(/([MLHVQZ])([^MLHVQZ]*)/g)) {
    const n = (rest.match(/-?\d+(?:\.\d+)?/g) ?? []).map((v) => v / UPM)
    if (cmd === 'M') {
      ;[x, y] = n
      path.moveTo(x, y)
      for (let i = 2; i < n.length; i += 2) path.lineTo((x = n[i]), (y = n[i + 1]))
    } else if (cmd === 'L') for (let i = 0; i < n.length; i += 2) path.lineTo((x = n[i]), (y = n[i + 1]))
    else if (cmd === 'H') for (const v of n) path.lineTo((x = v), y)
    else if (cmd === 'V') for (const v of n) path.lineTo(x, (y = v))
    else if (cmd === 'Q') for (let i = 0; i < n.length; i += 4) path.quadraticCurveTo(n[i], n[i + 1], (x = n[i + 2]), (y = n[i + 3]))
  }
  return path.toShapes()
}

const cache = {}
function glyphGeometry(ch) {
  return (cache[ch] ??= new THREE.ExtrudeGeometry(toShapes(GLYPHS[ch][1]), {
    depth: EXTRUDE,
    curveSegments: 14,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelOffset: -0.004,
    bevelSegments: 2,
  }))
}

/** Lays the lines out from a top-left origin, in em. The "o" of "unlock" is left open for the lock. */
export function layoutTitle(lines, material) {
  const group = new THREE.Group()
  const lock = new THREE.Vector2()
  let width = 0
  let lockRow = 0 // width of the line the lock is on
  lines.forEach((line, row) => {
    const baseline = -0.7 - row * LINE
    const lockAt = line.includes('unlock') ? line.indexOf('unlock') + 3 : -1
    let x = 0
    ;[...line].forEach((ch, i) => {
      if (i === lockAt) {
        lock.set(x + RING + 0.012, baseline + 0.264)
        x += RING_ADVANCE
        return
      }
      if (ch !== ' ') {
        const m = new THREE.Mesh(glyphGeometry(ch), material)
        m.position.set(x, baseline, 0)
        m.castShadow = m.receiveShadow = true
        group.add(m)
      }
      x += GLYPHS[ch][0] / UPM - 0.004
    })
    width = Math.max(width, x)
    if (lockAt >= 0) lockRow = x
  })
  return { group, lock, width, lockRow, height: 0.7 + (lines.length - 1) * LINE + 0.17 }
}

export function disposeGlyphs() {
  for (const k of Object.keys(cache)) {
    cache[k].dispose()
    delete cache[k]
  }
}

/* ---------- the key: the Phonetic P with a longer stem and teeth ---------- */

export const KEY = { axisX: 18, thick: 33, length: 250, pLength: 160 }
const FOLD = 150 // below this, the P's stem stretches into the key's shaft
const COLORS = ['#396bb2', '#20abe2', '#0976bb'] // back to front, as in the logo

// Three steps down the shaft, one per round of the test: [top, bottom, reach].
const TEETH = [
  [-174, -190, 64],
  [-190, -203, 50],
  [-203, -230, 69],
]

function keyShape(withTeeth = true) {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.lineTo(62, 0)
  s.bezierCurveTo(96.2, 0, 118, -22.4, 118, -52)
  s.bezierCurveTo(118, -81.6, 96.2, -104, 62, -104)
  for (const [x, y] of [
    [36, -104],
    ...(withTeeth ? [[36, -174], ...TEETH.flatMap(([y0, y1, x]) => [[x, y0], [x, y1]]), [36, -230]] : []),
    [36, -250],
    [0, -250],
  ])
    s.lineTo(x, y)
  s.closePath()
  const eye = new THREE.Path()
  eye.moveTo(36, -30)
  eye.lineTo(36, -74)
  eye.lineTo(60, -74)
  eye.bezierCurveTo(74, -74, 82, -64.5, 82, -52)
  eye.bezierCurveTo(82, -39.5, 74, -30, 60, -30)
  eye.closePath()
  s.holes.push(eye)
  return s
}

/** A shape as the logo's three stacked layers, back to front. */
function extrudeLayers(shape, colors) {
  const layer = KEY.thick / 3
  return colors.map((color, i) => {
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: layer - 1.2,
      curveSegments: 40,
      bevelThickness: 0.6,
      bevelSize: 0.7,
      bevelOffset: -0.7,
      bevelSegments: 3,
    })
    geo.translate(0, 0, i * layer + 0.6 - KEY.thick / 2)
    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.9 }),
    )
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  })
}

/** The same key with nothing cut yet. Each tooth is a group whose x scale is how far it has been cut. */
export function makeBlankKey(colors) {
  const group = new THREE.Group()
  const body = extrudeLayers(keyShape(false), colors)
  for (const m of body) m.geometry.translate(-KEY.axisX, 0, 0)
  group.add(...body)
  const teeth = TEETH.map(([y0, y1, reach]) => {
    const s = new THREE.Shape()
    s.moveTo(-3, y0)
    s.lineTo(reach - 36, y0)
    s.lineTo(reach - 36, y1)
    s.lineTo(-3, y1)
    s.closePath()
    const tooth = new THREE.Group()
    tooth.add(...extrudeLayers(s, colors))
    tooth.position.x = 36 - KEY.axisX
    tooth.scale.x = 0.001
    tooth.userData.y = (y0 + y1) / 2
    group.add(tooth)
    return tooth
  })
  return { group, teeth }
}

/** Origin sits on the shaft's axis, level with the top of the P. `morph(shaft, teeth)`: 0,0 is the plain logo P. */
export function makeKey() {
  const group = new THREE.Group()
  const parts = extrudeLayers(keyShape(), COLORS).map((mesh) => {
    group.add(mesh)
    return { mesh, base: mesh.geometry.attributes.position.array.slice() }
  })

  let last = ''
  const morph = (shaft, teeth) => {
    const id = `${shaft.toFixed(3)} ${teeth.toFixed(3)}`
    if (id === last) return
    last = id
    const stretch = 0.1 + 0.9 * shaft
    for (const { mesh, base } of parts) {
      const pos = mesh.geometry.attributes.position
      for (let i = 0; i < base.length; i += 3) {
        const x = base[i]
        const y = base[i + 1]
        const below = y < -FOLD
        pos.array[i] = (below && x > 36.2 ? 36 + (x - 36) * teeth : x) - KEY.axisX
        pos.array[i + 1] = below ? -FOLD + (y + FOLD) * stretch : y
      }
      pos.needsUpdate = true
      mesh.geometry.computeBoundingSphere()
    }
  }
  morph(0, 0)
  return { group, morph }
}

/* ---------- the lock: a ring (the letter), a turning plug, and the keyhole through it ---------- */

/** Built with radius 1 around its centre. `unit` is one key unit in that space. */
export const LOCK_INNER = 0.62
export const LOCK_UNIT = LOCK_INNER / 66

export function makeLock(ringMaterial, plugMaterial) {
  const door = new THREE.Group()
  const u = LOCK_UNIT

  const ring = new THREE.Shape().absarc(0, 0, 1, 0, Math.PI * 2)
  ring.holes.push(new THREE.Path().absarc(0, 0, LOCK_INNER, 0, Math.PI * 2, true))
  const ringMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(ring, { depth: 0.34, curveSegments: 72, bevelThickness: 0.014, bevelSize: 0.014, bevelOffset: -0.014, bevelSegments: 2 }),
    ringMaterial,
  )
  ringMesh.position.z = -0.24

  const disc = new THREE.Shape().absarc(0, 0, LOCK_INNER * 0.985, 0, Math.PI * 2)
  // Round head, straight slot. The shaft fills the head, the teeth pass through the slot.
  const r = 29 * u
  const half = 18.5 * u
  const start = -Math.acos(half / r)
  const hole = new THREE.Path()
  hole.moveTo(half, -57 * u)
  hole.lineTo(half, Math.sin(start) * r)
  hole.absarc(0, 0, r, start, Math.PI - start, false)
  hole.lineTo(-half, -57 * u)
  hole.closePath()
  disc.holes.push(hole)
  const plug = new THREE.Mesh(
    new THREE.ExtrudeGeometry(disc, { depth: 0.2, curveSegments: 72, bevelThickness: 0.012, bevelSize: 0.012, bevelOffset: -0.012, bevelSegments: 2 }),
    plugMaterial,
  )
  plug.position.z = -0.2
  for (const m of [ringMesh, plug]) m.castShadow = m.receiveShadow = true
  door.add(ringMesh, plug)
  return { door, plug }
}

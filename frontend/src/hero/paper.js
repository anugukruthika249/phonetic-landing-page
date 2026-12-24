import * as THREE from 'three'
import { LONG_WAY, QUESTION } from '../lib/data'

const W = 1000
const H = 1360
export const PAPER_RATIO = W / H
const HAND = "56px Kalam, 'Segoe Print', cursive"
const PENCIL = '#27466f'
const RED = '#d8493a'
const LEFT = 118
const TOP = 420
const STEP = 83

function blank() {
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, W, H)
  g.fillStyle = 'rgba(57,107,178,0.2)'
  for (let y = TOP - STEP * 4 + 16; y < H - 20; y += STEP) g.fillRect(0, y, W, 2)
  g.fillStyle = 'rgba(234,90,74,0.35)'
  g.fillRect(LEFT - 28, 0, 3, H)
  return [c, g]
}

function texture(c) {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** The sheet the question arrives on. `write(n)` shows the first n characters of the working. */
export function questionSheet() {
  const [c, g] = blank()
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, W, TOP - STEP + 18)
  g.fillStyle = '#062745'
  g.font = "700 58px 'Bricolage Grotesque', sans-serif"
  let line = ''
  let y = 104
  for (const word of QUESTION.split(' ')) {
    if (g.measureText(line + word).width > W - 150) {
      g.fillText(line, 72, y)
      line = ''
      y += 68
    }
    line += `${word} `
  }
  g.fillText(line, 72, y)
  const base = g.getImageData(0, 0, W, H)
  const map = texture(c)
  map.generateMipmaps = false
  map.minFilter = THREE.LinearFilter

  const total = LONG_WAY.join('').length
  const tip = { x: LEFT, y: TOP }
  let shown = -1
  const write = (n) => {
    if (n === shown) return tip
    shown = n
    g.putImageData(base, 0, 0)
    g.font = HAND
    g.fillStyle = PENCIL
    let left = n
    tip.x = LEFT
    tip.y = TOP
    LONG_WAY.forEach((text, i) => {
      if (left <= 0) return
      const part = text.slice(0, left)
      g.fillText(part, LEFT, TOP + i * STEP)
      tip.x = LEFT + g.measureText(part).width
      tip.y = TOP + i * STEP
      left -= text.length
    })
    map.needsUpdate = true
    return tip
  }
  write(0)
  return { map, write, total, width: W, height: H }
}

// Rough work: [text, crossed out]. The sums are right; the ideas are the ones people try first.
const ROUGH = [
  [['12, 24, 36, 48, 60, 72 ...'], ['18, 36, 54, 72, 90 ...'], ['36 is in both'], ['LCM = 72', 1], ['LCM = 36'], ['36 ÷ 12 = 3'], ['36 ÷ 18 = 2'], ['3 + 2 = 5'], ['5 what?'], ['5 parts a day'], ['36 ÷ 5 = ...']],
  [['try 6 days'], ['6/12 + 6/18 = 0.83'], ['not enough', 1], ['try 8 days'], ['8/12 + 8/18 = 1.11'], ['too much', 1], ['try 7 days'], ['7/12 + 7/18 = 0.97'], ['so close', 1], ['try 7.5 ...'], ['7.5/12 + 7.5/18 = 1.04']],
  [['12 + 18 = 30'], ['30 ÷ 2 = 15 days', 1], ['but A alone takes 12!'], ['so less than 12'], ['18 − 12 = 6 days?', 1], ['why 6?'], ['start again'], ['A: 1/12 a day'], ['B: 1/18 a day'], ['1/12 + 1/18 = 2/30', 1], ['same denominator first']],
  [['1 ÷ 12 = 0.08333...'], ['1 ÷ 18 = 0.05555...'], ['0.08333 + 0.05555'], ['= 0.13888...'], ['1 ÷ 0.13888 = ?'], ['0.13888 × 7 = 0.97216'], ['1 − 0.97216 = 0.02784'], ['0.02784 ÷ 0.13888'], ['= 0.2 and a bit'], ['7.2?'], ['check again']],
  [['36 ÷ 5'], ['5 × 7 = 35'], ['36 − 35 = 1'], ['10 ÷ 5 = 2'], ['7 remainder 2', 1], ['7.2'], ['check: 7.2 ÷ 12 = 0.6'], ['7.2 ÷ 18 = 0.4'], ['0.6 + 0.4 = 1'], ['ok!'], ['time??']],
]

export function roughSheets() {
  return ROUGH.map((lines, page) => {
    const [c, g] = blank()
    g.font = HAND
    lines.forEach(([text, wrong], i) => {
      const y = TOP - STEP * 3 + i * STEP * 1.25
      g.save()
      g.translate(LEFT + ((i * 37 + page * 53) % 90), y)
      g.rotate((((i * 7 + page * 3) % 5) - 2) * 0.008)
      g.fillStyle = PENCIL
      g.fillText(text, 0, 0)
      if (wrong) {
        const w = g.measureText(text).width
        g.strokeStyle = RED
        g.lineWidth = 6
        g.lineCap = 'round'
        g.beginPath()
        g.moveTo(-10, -8)
        g.lineTo(w * 0.35, -30)
        g.lineTo(w * 0.55, -10)
        g.lineTo(w + 14, -28)
        g.stroke()
      }
      g.restore()
    })
    return texture(c)
  })
}

/** A page of height 1 with a soft curl. */
export function pageGeometry(curl) {
  const geo = new THREE.PlaneGeometry(PAPER_RATIO, 1, 10, 14)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / PAPER_RATIO
    const y = p.getY(i)
    p.setZ(i, curl * ((x + y * 0.6) ** 2 * 0.55 + 0.05 * Math.sin(y * 5)))
  }
  geo.computeVertexNormals()
  return geo
}

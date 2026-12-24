import * as THREE from 'three'

/** The sky on the other side of the lock: brand blues with drifting cloud, painted on a dome. */
export function makeSky() {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    toneMapped: false,
    uniforms: { uTime: { value: 0 }, uLift: { value: 0 } },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec3 vDir;
      uniform float uTime, uLift;
      float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      float fbm(vec2 p) {
        float a = 0.5, v = 0.0;
        for (int i = 0; i < 5; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; }
        return v;
      }
      void main() {
        vec3 d = normalize(vDir);
        vec2 uv = d.xy / max(0.25, -d.z);
        uv.y += uLift; // from outside, look at the deep part of the sky
        vec3 blue = vec3(0.035, 0.463, 0.733);
        vec3 cyan = vec3(0.125, 0.671, 0.886);
        vec3 col = mix(cyan, blue, smoothstep(-0.25, 0.32, uv.y));
        col = mix(vec3(0.80, 0.93, 0.99), col, smoothstep(-0.42, -0.02, uv.y));
        vec2 p = uv * vec2(3.2, 5.4) + 40.0 + vec2(uTime * 0.012, 0.0);
        float warp = fbm(p + 7.0);
        float n = fbm(p + warp * 0.9);
        float lit = fbm(p + warp * 0.9 + vec2(-0.12, 0.2));
        float cover = mix(0.44, 0.66, smoothstep(-0.35, 0.25, uv.y));
        float cloud = smoothstep(cover, cover + 0.26, n);
        vec3 body = mix(vec3(0.72, 0.87, 0.97), vec3(1.0), clamp(0.55 + (n - lit) * 4.0, 0.0, 1.0));
        gl_FragColor = vec4(mix(col, body, cloud * 0.94), 1.0);
      }`,
  })
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 24), material)
  mesh.renderOrder = 5
  mesh.frustumCulled = false
  return mesh
}

/** A soft cumulus, painted once and reused by every puff. */
function puffTexture() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 512
  const g = c.getContext('2d')
  g.scale(2, 2)
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  // Billows: big and shaded first, then smaller and brighter toward the light at the upper left.
  const lumps = Array.from({ length: 9 }, (_, i) => {
    const t = (i / 8) * 2 - 1
    return [256 + t * 165, 172 - (1 - t * t) * (44 + rnd() * 34), 34 + (1 - Math.abs(t)) * 34]
  })
  for (let pass = 0; pass < 3; pass++)
    for (const [cx, cy, cr] of lumps)
      for (let i = 0; i < 16; i++) {
        const turn = rnd() * Math.PI * 2
        const off = Math.sqrt(rnd()) * cr * 0.8
        const r = cr * (0.62 - pass * 0.14) * (0.6 + rnd() * 0.6)
        const x = cx + Math.cos(turn) * off - pass * 5
        const y = Math.min(196, cy + Math.sin(turn) * off * 0.8 - pass * 7)
        const tint = ['196,222,241', '232,244,252', '255,255,255'][pass]
        const grad = g.createRadialGradient(x, y, r * 0.15, x, y, r)
        grad.addColorStop(0, `rgba(${tint},0.5)`)
        grad.addColorStop(0.6, `rgba(${tint},0.26)`)
        grad.addColorStop(1, `rgba(${tint},0)`)
        g.fillStyle = grad
        g.fillRect(x - r, y - r, r * 2, r * 2)
      }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.premultiplyAlpha = true // keeps the soft edges free of banding
  return t
}

export function makePuffs(spots) {
  const group = new THREE.Group()
  const map = puffTexture()
  for (const [x, y, z, w, o] of spots) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, opacity: o, premultipliedAlpha: true, depthWrite: false, toneMapped: false }))
    m.position.set(x, y, z)
    m.scale.set(w, w / 2, 1)
    m.renderOrder = 6
    group.add(m)
  }
  return group
}

import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const materialCache = new Map(),
  geometryCache = new Map()
function mat(color) {
  if (color.isMaterial) return color
  if (!materialCache.has(color))
    materialCache.set(color, new T.MeshStandardMaterial({ color, roughness: 0.64 }))
  return materialCache.get(color)
}
function geometry(key, make) {
  if (!geometryCache.has(key)) geometryCache.set(key, make())
  return geometryCache.get(key)
}
function group(p, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  p.add(g)
  return g
}
function obj(p, geo, color, x, y, z) {
  const m = new T.Mesh(geo, mat(color))
  p.add(m)
  m.position.set(x, y, z)
  m.receiveShadow = m.castShadow = true
  return m
}
function box(p, c, x, y, z, w, h, d, r = 0.04) {
  const g = geometry([w, h, d, r].join(), () =>
    r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
  )
  return obj(p, g, c, x, y, z)
}
function ball(p, c, x, y, z, w, h = w, d = w) {
  const m = obj(
    p,
    geometry('ball', () => new T.SphereGeometry(1, 18, 12)),
    c,
    x,
    y,
    z,
  )
  m.scale.set(w, h, d)
  return m
}
function cyl(p, c, x, y, z, top, bottom, h, n = 24) {
  return obj(
    p,
    geometry('c' + [top, bottom, h, n].join(), () => new T.CylinderGeometry(top, bottom, h, n)),
    c,
    x,
    y,
    z,
  )
}
function ring(p, c, x, y, z, r, d) {
  return obj(
    p,
    geometry('r' + r + ',' + d, () => new T.TorusGeometry(r, d, 8, 40)),
    c,
    x,
    y,
    z,
  )
}
function batch(g) {
  g.updateWorldMatrix(true, true)
  const inv = g.matrixWorld.clone().invert(),
    bins = new Map()
  g.traverse((m) => {
    if (!m.isMesh) return
    const key = m.material
    if (!bins.has(key)) bins.set(key, [])
    const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld))
    bins.get(key).push(geo)
  })
  g.clear()
  for (const [key, parts] of bins) {
    const mesh = obj(g, mergeGeometries(parts), key, 0, 0, 0)
    mesh.userData.merged = true
    parts.forEach((geo) => geo.dispose())
  }
}
const navy = 0x203458,
  deep = 0x10213a,
  light = 0xfff9df,
  steel = 0x7891ae
const colors = [0x04c9d6, 0xff5724],
  trim = [0x067b9c, 0xc23519]
const glowing = (hex) => new T.MeshBasicMaterial({ color: hex })
const white = glowing(0xfffce8),
  mint = glowing(0x62fff1)
const shade = new T.MeshBasicMaterial({
  map: (() => {
    const c = document.createElement('canvas')
    c.width = c.height = 96
    const ctx = c.getContext('2d')
    const g = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
    g.addColorStop(0, '#ffffffff')
    g.addColorStop(0.54, '#ffffff94')
    g.addColorStop(1, '#ffffff00')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 96, 96)
    return new T.CanvasTexture(c)
  })(),
  color: 0x13254d,
  transparent: true,
  opacity: 0.53,
  depthWrite: false,
})
function shadow(p, w, d, y = 0.012) {
  const o = obj(
    p,
    geometry('plane', () => new T.PlaneGeometry()),
    shade,
    0,
    y,
    0,
  )
  o.scale.set(w, d, 1)
  o.rotation.x = -Math.PI / 2
  o.castShadow = false
  o.receiveShadow = false
  return o
}
function robot(root, i) {
  const col = colors[i],
    g = group(root)
  for (let n of [-1, 1]) {
    box(g, navy, n * 0.165, 0.104, 0.005, 0.246, 0.198, 0.347, 0.08)
    box(g, trim[i], n * 0.165, 0.108, 0.12, 0.236, 0.13, 0.16, 0.054)
    ball(g, deep, n * 0.3, 0.315, 0, 0.106, 0.12, 0.113)
    box(g, col, n * 0.35, 0.28, 0.025, 0.156, 0.232, 0.204, 0.073)
    ball(g, navy, n * 0.35, 0.204, 0.034, 0.08, 0.075, 0.087)
  }
  box(g, 0xf2ede1, 0, 0.315, 0, 0.515, 0.342, 0.376, 0.125)
  box(g, col, 0, 0.307, 0.197, 0.209, 0.125, 0.042, 0.022)
  box(g, white, 0, 0.32, 0.222, 0.103, 0.029, 0.02, 0.009)
  box(g, trim[i], 0, 0.68, -0.008, 0.738, 0.527, 0.612, 0.182)
  box(g, col, 0, 0.723, 0.007, 0.764, 0.53, 0.617, 0.176)
  box(g, navy, 0, 0.737, 0.236, 0.685, 0.403, 0.233, 0.115).rotation.x = -0.32
  box(g, 0x0d1832, 0, 0.743, 0.263, 0.636, 0.346, 0.223, 0.099).rotation.x = -0.32
  for (let n of [-1, 1]) {
    const eye = box(g, white, n * 0.141, 0.763, 0.381, 0.078, 0.142, 0.042, 0.021)
    eye.rotation.x = -0.32
    box(g, trim[i], n * 0.382, 0.705, -0.009, 0.073, 0.223, 0.222, 0.036)
    box(g, light, n * 0.416, 0.718, -0.004, 0.044, 0.136, 0.144, 0.022)
  }
  cyl(g, navy, 0, 1.049, -0.108, 0.025, 0.035, 0.18)
  ball(g, col, 0, 1.156, -0.108, 0.082)
  ball(g, white, -0.026, 1.197, -0.06, 0.023)
  if (i === 0) ring(g, white, 0, 0.994, 0.002, 0.078, 0.019).rotation.x = Math.PI / 2
  else box(g, white, 0, 0.993, 0, 0.135, 0.014, 0.135, 0.006).rotation.y = Math.PI / 4
  batch(g)
  return g
}
function block(g) {
  box(g, deep, 0, 0.093, 0, 0.931, 0.156, 0.93, 0.055)
  box(g, 0x455579, 0, 0.338, 0, 0.91, 0.512, 0.91, 0.088)
  box(g, 0x64789e, 0, 0.584, 0, 0.902, 0.123, 0.902, 0.062)
  box(g, 0x3b4b70, 0, 0.638, 0, 0.704, 0.038, 0.704, 0.018)
  for (let n of [-1, 1]) {
    box(g, steel, 0, 0.663, 0, 0.52, 0.04, 0.096, 0.019).rotation.y = n * 0.7854
    for (let j of [-1, 1]) cyl(g, 0xbacbe4, 0.343 * n, 0.647, 0.342 * j, 0.031, 0.031, 0.025, 8)
  }
  for (let i = 0; i < 4; i++) {
    const a = group(g)
    a.rotation.y = (i * Math.PI) / 2
    box(a, navy, 0, 0.357, 0.456, 0.626, 0.207, 0.023, 0.011)
    for (let n = -1; n <= 1; n++)
      box(a, 0x8395b0, n * 0.165, 0.358, 0.474, 0.075, 0.14, 0.017, 0.008).rotation.z = -0.29
  }
}
function pad(g, i) {
  const c = colors[i],
    t = trim[i]
  cyl(g, t, 0, 0.035, 0, 0.426, 0.46, 0.072, 32)
  cyl(g, c, 0, 0.081, 0, 0.391, 0.413, 0.034, 32)
  ring(g, white, 0, 0.104, 0, 0.339, 0.018).rotation.x = Math.PI / 2
  cyl(g, t, 0, 0.103, 0, 0.295, 0.295, 0.024, 32)
  if (!i) ring(g, white, 0, 0.126, 0, 0.134, 0.036).rotation.x = Math.PI / 2
  else box(g, white, 0, 0.129, 0, 0.233, 0.03, 0.233, 0.013).rotation.y = Math.PI / 4
  for (let j = 0; j < 4; j++) {
    const dot = group(g)
    dot.rotation.y = (j * Math.PI) / 2
    box(dot, white, 0, 0.094, 0.405, 0.094, 0.024, 0.055, 0.01)
  }
}
function inverter(g) {
  box(g, 0x55229d, 0, 0.045, 0, 0.86, 0.104, 0.86, 0.05)
  box(g, 0xa65aff, 0, 0.098, 0, 0.737, 0.061, 0.739, 0.03)
  for (let j of [-1, 1]) {
    box(g, white, 0, 0.14, 0.123 * j, 0.487, 0.02, 0.057, 0)
    for (let n of [-1, 1])
      box(g, white, j * 0.18, 0.14, j * 0.123 + n * 0.048, 0.167, 0.02, 0.058, 0).rotation.y =
        j * n * 0.71
  }
}
function base(scene, l) {
  const { w, h } = l
  const g = group(scene)
  box(g, navy, 0, -0.37, 0, w + 0.46, 0.544, h + 0.46, 0.189)
  box(g, steel, 0, -0.516, 0, w + 0.428, 0.074, h + 0.426, 0.037)
  box(g, 0x96b3c3, 0, -0.141, 0, w + 0.47, 0.238, h + 0.47, 0.117)
  box(g, 0x465c76, 0, -0.095, 0, w + 0.124, 0.22, h + 0.124, 0.103)
  for (let n of [-1, 1]) {
    box(g, deep, n * (w * 0.5 - 0.49), -0.382, h / 2 + 0.228, 0.82, 0.152, 0.026, 0.01)
    for (let j = -1; j <= 1; j++)
      box(g, mint, n * (w * 0.5 - 0.49) + j * 0.19, -0.381, h / 2 + 0.247, 0.106, 0.06, 0.018, 0.009)
    for (let b of [-1, 1]) {
      const x = n * (w / 2 + 0.078),
        z = b * (h / 2 + 0.078)
      cyl(g, navy, x, -0.016, z, 0.067, 0.067, 0.04, 10)
      cyl(g, steel, x, 0.006, z, 0.042, 0.042, 0.016, 6)
    }
  }
  box(g, 0x202e4c, 0, -0.39, h / 2 + 0.242, 0.955, 0.223, 0.046, 0.02)
  for (let i = -2; i <= 2; i++)
    box(g, 0xffb33a, i * 0.153, -0.39, h / 2 + 0.27, 0.086, 0.153, 0.031, 0.011).rotation.z = -0.43
  for (let i = 0; i < l.map.length; i++) {
    const x = i % w,
      z = Math.floor(i / w),
      cell = group(g, x - (w - 1) / 2, 0, z - (h - 1) / 2)
    box(cell, (x + z) % 2 ? 0xf5f3dc : 0xfff9e8, 0, 0.041, 0, 0.968, 0.159, 0.968, 0.064)
    const top = group(cell, 0, 0.12, 0),
      v = l.map[i]
    if (v === '#') block(top)
    if (v === 'a' || v === 'b') pad(top, v === 'a' ? 0 : 1)
    if (v === '*') inverter(top)
  }
  batch(g)
  return g
}
export function createView(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 70)
  cam.position.set(0, 13, 10)
  cam.lookAt(0, 0, 0)
  scene.add(new T.HemisphereLight(0xf8fcff, 0xb5bbde, 1.77))
  const sun = new T.DirectionalLight(0xffefd3, 2.03)
  sun.position.set(-4, 9, 3)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 24 })
  sun.shadow.normalBias = 0.018
  sun.shadow.bias = -0.00035
  scene.add(sun)
  const bounce = new T.DirectionalLight(0x8bddff, 0.75)
  bounce.position.set(3, 4, -3)
  scene.add(bounce)
  const bots = [0, 1].map((i) => robot(scene, i))
  const shadows = bots.map(() => shadow(scene, 1.14, 0.85))
  const halos = bots.map((_, i) => {
    const m = ring(scene, glowing(i ? 0xffb939 : 0x6affed), 0, 0.158, 0, 0.436, 0.045)
    m.rotation.x = Math.PI / 2
    return m
  })
  let stage, l, frame
  function resize() {
    if (!l) return
    const width = canvas.clientWidth,
      height = canvas.clientHeight
    const a = width / height,
      H = Math.max(l.h * 0.797 + 1.48, (l.w + 0.82) / a)
    Object.assign(cam, {
      left: (-H * a) / 2,
      right: (H * a) / 2,
      top: H / 2 + 0.07,
      bottom: -H / 2 + 0.07,
    })
    cam.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(2, devicePixelRatio))
    renderer.setSize(width, height, false)
    renderer.render(scene, cam)
  }
  function show(level) {
    if (stage) {
      scene.remove(stage)
      stage.traverse((m) => {
        if (m.userData.merged) m.geometry.dispose()
      })
    }
    l = level
    stage = base(scene, level)
    resize()
  }
  function draw(s, from = s, win = false) {
    cancelAnimationFrame(frame)
    const start = performance.now(),
      duration = matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 0
        : win
          ? 420
          : s === from
            ? 0
            : 190
    function tick(now) {
      const t = duration ? Math.min(1, (now - start) / duration) : 1,
        k = t * t * (3 - 2 * t)
      for (let i = 0; i < 2; i++) {
        const r = bots[i],
          field = i ? 'b' : 'a',
          a = from[field],
          b = s[field],
          dx = (b % l.w) - (a % l.w),
          dz = Math.floor(b / l.w) - Math.floor(a / l.w)
        const x = (a % l.w) + dx * k - (l.w - 1) / 2,
          z = Math.floor(a / l.w) + dz * k - (l.h - 1) / 2
        const dock = l.map[b] === field,
          was = l.map[a] === field
        const hop = Math.sin(t * Math.PI) * (win ? 0.57 : a === b ? 0 : 0.26)
        r.position.set(x, 0.131 + 0.135 * (Number(was) * (1 - k) + Number(dock) * k) + hop, z)
        r.rotation.z = -dx * hop * 0.47
        r.rotation.y = (i ? -0.11 : 0.11) + dx * hop * 0.63
        r.rotation.x = dz * hop * 0.3
        shadows[i].position.set(x, 0.138, z)
        halos[i].visible = dock && t > 0.76
        halos[i].position.set(x, 0.243, z)
      }
      renderer.render(scene, cam)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    tick(start)
  }
  new ResizeObserver(resize).observe(canvas)
  return { show, draw }
}

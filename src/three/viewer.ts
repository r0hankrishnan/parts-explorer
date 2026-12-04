// 3D viewer: shaft, cutaway housing, the bearing being tried, and red interference.
// Plain three.js (no React) so it can be read on its own. React talks to it through `update()`.
// AI-assisted (Claude); see ATTRIBUTION.md.
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { hasInnerRing, type Bearing } from '../legacy/adapter'
import { ranges } from '../legacy/adapter'

export interface ViewState {
  shaft: number
  bore: number
  width: number
  cut: boolean
  bearing: Bearing | null
  bearingFits: boolean
}

type P = [number, number, boolean?] // profile point: [radius, axial position, smooth?]

const HOME_DIR = new THREE.Vector3(150, 95, 168).normalize()
const PHI_C = Math.atan2(-HOME_DIR.y, HOME_DIR.z) // the cutaway faces the starting camera
const reduceMotion = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Revolve a closed (r, y) profile around the Y axis. Sharp corners get flat shading, smooth runs stay smooth. */
function revolve(pts: P[], mat: THREE.Material, p0: number, pl: number, segs: number) {
  const g = new THREE.Group()
  const all = [...pts, pts[0]]
  let run: P[] = [all[0]]
  const flush = () => {
    if (run.length < 2) return
    const geo = new THREE.LatheGeometry(run.map((p) => new THREE.Vector2(Math.max(p[0], 1e-4), p[1])), segs, p0, pl)
    const m = new THREE.Mesh(geo, mat)
    m.castShadow = m.receiveShadow = true
    g.add(m)
  }
  for (let i = 1; i < all.length; i++) {
    run.push(all[i])
    if (!all[i][2]) {
      flush()
      run = [all[i]]
    }
  }
  return g
}

/** Flat section face where the cutaway slices the solid. */
function cap(pts: P[], mat: THREE.Material, phi: number) {
  const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1])))), mat)
  m.rotation.y = phi - Math.PI / 2
  m.castShadow = m.receiveShadow = true
  return m
}

function dispose(o: THREE.Object3D | null) {
  if (!o) return
  o.traverse((c) => (c as THREE.Mesh).geometry?.dispose())
  o.parent?.remove(o)
}

function hatchTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const x = c.getContext('2d')!
  x.fillStyle = '#cfd1cc'
  x.fillRect(0, 0, 64, 64)
  x.strokeStyle = '#8e928c'
  x.lineWidth = 4
  for (let i = -64; i <= 128; i += 16) {
    x.beginPath()
    x.moveTo(i, 0)
    x.lineTo(i + 64, 64)
    x.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

// ---------- bearing models ----------
function grooveOut(rc: number, Rg: number, rs: number): P[] {
  const a = Math.acos(Math.min(1, (rc - rs) / Rg))
  return Array.from({ length: 17 }, (_, i) => {
    const t = -a + (2 * a * i) / 16
    return [rc - Rg * Math.cos(t), Rg * Math.sin(t), i > 0 && i < 16] as P
  })
}
function grooveIn(rc: number, Rg: number, rs: number): P[] {
  const a = Math.acos(Math.min(1, (rs - rc) / Rg))
  return Array.from({ length: 17 }, (_, i) => {
    const t = -a + (2 * a * i) / 16
    return [rc + Rg * Math.cos(t), -Rg * Math.sin(t), i > 0 && i < 16] as P
  })
}
function ring(rIn: number, rOut: number, B: number, ch: number, outer?: P[], inner?: P[]): P[] {
  const y0 = -B / 2, y1 = B / 2
  return [[rIn + ch, y0], [rOut - ch, y0], [rOut, y0 + ch], ...(outer ?? []), [rOut, y1 - ch], [rOut - ch, y1], [rIn + ch, y1], [rIn, y1 - ch], ...(inner ?? []), [rIn, y0 + ch]]
}
function place(g: THREE.Group, mesh: THREE.Mesh, r: number, y: number, phi: number, dir?: [number, number]) {
  mesh.position.set(r * Math.sin(phi), y, r * Math.cos(phi))
  if (dir) {
    const v = new THREE.Vector3(Math.sin(phi) * dir[0], dir[1], Math.cos(phi) * dir[0]).normalize()
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v)
  } else mesh.rotation.y = phi
  mesh.castShadow = mesh.receiveShadow = true
  g.add(mesh)
}

interface Mats { ring: THREE.Material; roll: THREE.Material; cage: THREE.Material }

function buildBearing(b: Bearing, m: Mats) {
  const g = new THREE.Group()
  const d2 = b.d / 2, D2 = b.D / 2, B = b.B, t = D2 - d2, rp = (d2 + D2) / 2, ch = Math.min(0.6, t * 0.07)
  const TAU = Math.PI * 2
  const add = (p: P[]) => g.add(revolve(p, m.ring, 0, TAU, 96))
  if (b.type === 'dg' || b.type === 'ac') {
    const Dw = Math.min(0.58 * t, 0.72 * B), Rg = 0.52 * Dw, ri = rp - 0.3 * Dw, ro = rp + 0.3 * Dw
    add(ring(d2, ri, B, ch, grooveOut(rp, Rg, ri)))
    add(ring(ro, D2, B, ch, undefined, grooveIn(rp, Rg, ro)))
    const Z = Math.max(7, Math.floor((TAU * rp) / (Dw * (b.type === 'ac' ? 1.2 : 1.34))))
    const sg = new THREE.SphereGeometry(Dw / 2, 40, 24)
    for (let i = 0; i < Z; i++) place(g, new THREE.Mesh(sg, m.roll), rp, 0, (i * TAU) / Z)
    const cy = Dw / 2 + 0.35, gap = 2 * rp * Math.sin(Math.PI / Z) - Dw
    for (const s of [1, -1]) {
      const a = s > 0 ? cy : -cy - 0.45, c = s > 0 ? cy + 0.45 : -cy
      g.add(revolve([[rp - 0.2 * Dw, a], [rp + 0.2 * Dw, a], [rp + 0.2 * Dw, c], [rp - 0.2 * Dw, c]], m.cage, 0, TAU, 96))
    }
    const bg = new THREE.BoxGeometry(Math.max(0.35, gap * 0.6), 2 * cy, 0.4 * Dw)
    for (let i = 0; i < Z; i++) place(g, new THREE.Mesh(bg, m.cage), rp, 0, ((i + 0.5) * TAU) / Z)
  } else if (b.type === 'cr' || b.type === 'nr') {
    const nr = b.type === 'nr', inner = hasInnerRing(b)
    const it = nr ? (inner ? 0.3 * t : 0) : 0
    const Dw = nr ? (inner ? 0.3 * t : 0.5 * t) : Math.min(0.5 * t, 0.5 * B)
    const r0 = nr ? d2 + it + Dw / 2 : rp, Lw = nr ? 0.75 * B : 0.62 * B, rib = r0 + Dw * 0.15, g2 = 0.3
    if (!nr || inner) add(ring(d2, r0 - Dw / 2, B, ch))
    add(ring(rib, D2, B, ch, undefined, [[rib, Lw / 2 + g2], [r0 + Dw / 2, Lw / 2 + g2], [r0 + Dw / 2, -Lw / 2 - g2], [rib, -Lw / 2 - g2]]))
    const Z = Math.floor((TAU * r0) / (Dw * (nr ? 1.12 : 1.32)))
    const cg = new THREE.CylinderGeometry(Dw / 2, Dw / 2, Lw, nr ? 16 : 36)
    for (let i = 0; i < Z; i++) place(g, new THREE.Mesh(cg, m.roll), r0, 0, (i * TAU) / Z)
    if (!nr) {
      const gap = 2 * r0 * Math.sin(Math.PI / Z) - Dw
      const bx = new THREE.BoxGeometry(Math.max(0.4, gap * 0.6), Lw, 0.35 * Dw)
      for (let i = 0; i < Z; i++) place(g, new THREE.Mesh(bx, m.cage), r0 - 0.1 * Dw, 0, ((i + 0.5) * TAU) / Z)
    }
  } else if (b.type === 'tr') {
    const be = 0.2, tn = Math.tan(be), Dw = 0.42 * t, Lw = 0.6 * B, y0 = -B / 2, y1 = B / 2
    const cup = (y: number) => rp + (Dw / 2) * Math.cos(be) + (y + (Dw / 2) * Math.sin(be)) * tn
    const con = (y: number) => rp - (Dw / 2) * Math.cos(be) + (y - (Dw / 2) * Math.sin(be)) * tn
    add([[cup(y0), y0], [D2 - ch, y0], [D2, y0 + ch], [D2, y1 - ch], [D2 - ch, y1], [cup(y1), y1]])
    const yA = (-Lw / 2) * Math.cos(be) - 0.2, yB = (Lw / 2) * Math.cos(be) + 0.2, rs = con(yA) + 0.15 * Dw, rl = Math.min(con(yB) + 0.35 * Dw, cup(yB) - 0.3)
    add([[d2 + ch, y0], [rs, y0], [rs, yA], [con(yA), yA], [con(yB), yB], [rl, yB], [rl, y1], [d2 + ch, y1], [d2, y1 - ch], [d2, y0 + ch]])
    const Z = Math.floor((TAU * rp) / (Dw * 1.3))
    const cg = new THREE.CylinderGeometry((Dw / 2) * 1.1, (Dw / 2) * 0.9, Lw, 32)
    for (let i = 0; i < Z; i++) place(g, new THREE.Mesh(cg, m.roll), rp, 0, (i * TAU) / Z, [Math.sin(be), Math.cos(be)])
  } else {
    const Dw = 0.42 * t, ri = rp - 0.2 * Dw, ro = rp + 0.2 * Dw, v = 0.607 * Dw
    add(ring(d2, ri, B, ch, [[ri, -v], [rp - 0.807 * Dw, 0], [ri, v]]))
    add(ring(ro, D2, B, ch, undefined, [[ro, v], [rp + 0.807 * Dw, 0], [ro, -v]]))
    const Z = Math.floor((TAU * rp) / (Dw * 1.05))
    const cg = new THREE.CylinderGeometry(Dw / 2, Dw / 2, Dw * 0.95, 28)
    for (let i = 0; i < Z; i++) place(g, new THREE.Mesh(cg, m.roll), rp, 0, (i * TAU) / Z, [1, i % 2 ? 1 : -1])
  }
  return g
}

// ---------- the viewer ----------
export class Viewer {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(28, 1, 1, 6000)
  private controls: OrbitControls
  private asm = new THREE.Group()
  private key: THREE.DirectionalLight
  private ground: THREE.Mesh
  private M: Record<string, THREE.MeshStandardMaterial>
  private shaftG: THREE.Object3D | null = null
  private housingG: THREE.Object3D | null = null
  private bearingG: THREE.Object3D | null = null
  private interG: THREE.Object3D | null = null
  private ro: ResizeObserver
  private gizmo: { r: THREE.WebGLRenderer; s: THREE.Scene; c: THREE.OrthographicCamera }
  // geometry state
  private target: ViewState | null = null
  private cur = { bore: 0, width: 0 }
  private dims = { SR: 0, RO: 0, RF: 0, HL: 0, FL: 0, shaftHalf: 0, scale: 1 }
  private keys = { shaft: -1, housing: '', bearing: '' }
  private slide: { t0: number; dist: number } | null = null
  private snapAnim: { from: THREE.Vector3; q: THREE.Quaternion; dist: number; t0: number } | null = null

  constructor(host: HTMLElement, gizmoCanvas: HTMLCanvasElement, canvas: HTMLCanvasElement) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    this.renderer = r
    r.setPixelRatio(Math.min(devicePixelRatio, 2))
    r.toneMapping = THREE.ACESFilmicToneMapping
    r.toneMappingExposure = 1.15
    r.shadowMap.enabled = true
    r.shadowMap.type = THREE.PCFSoftShadowMap
    const pm = new THREE.PMREMGenerator(r)
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture
    this.controls = new OrbitControls(this.camera, canvas)
    this.controls.enableDamping = true

    this.key = new THREE.DirectionalLight(0xffffff, 1.5)
    this.key.castShadow = true
    this.key.shadow.mapSize.set(2048, 2048)
    this.key.shadow.normalBias = 0.4
    const fill = new THREE.DirectionalLight(0xdfe6ff, 0.5)
    fill.position.set(-140, 40, -60)
    this.scene.add(this.key, fill, new THREE.HemisphereLight(0xffffff, 0x7d828a, 0.3))
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.ShadowMaterial({ opacity: 0.16 }))
    this.ground.rotation.x = -Math.PI / 2
    this.ground.receiveShadow = true
    this.scene.add(this.ground)

    const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, envMapIntensity: 1.7, ...o })
    const hatch = hatchTexture()
    this.M = {
      housing: std({ color: 0xc3c7cc, metalness: 0.55, roughness: 0.45 }),
      cap: std({ map: hatch, metalness: 0.1, roughness: 0.85 }),
      bolt: std({ color: 0x3c3f44, metalness: 0.8, roughness: 0.35 }),
      shaft: std({ color: 0xd3d6da, metalness: 0.9, roughness: 0.3 }),
      ring: std({ color: 0xe2e5e8, metalness: 0.92, roughness: 0.2 }),
      roll: std({ color: 0xf2f3f5, metalness: 0.95, roughness: 0.1 }),
      brass: std({ color: 0xc99a48, metalness: 1, roughness: 0.3 }),
      poly: std({ color: 0x2a2a2a, metalness: 0, roughness: 0.55 }),
      stamped: std({ color: 0x9ea3a9, metalness: 1, roughness: 0.38 }),
      bad: std({ color: 0xff6a1c, metalness: 0.35, roughness: 0.32, emissive: 0x3a1200 }),
      badRoll: std({ color: 0xff9a55, metalness: 0.4, roughness: 0.2, emissive: 0x2a0c00 }),
      inter: std({ color: 0xe3141b, emissive: 0xb0000a, emissiveIntensity: 0.8, metalness: 0, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }),
    }
    this.asm.rotation.z = -Math.PI / 2 // revolve axis (Y) becomes world X: the shaft runs along X
    this.scene.add(this.asm)

    this.ro = new ResizeObserver(() => this.resize(host))
    this.ro.observe(host)
    this.resize(host)
    this.gizmo = this.makeGizmo(gizmoCanvas)
    r.setAnimationLoop((now) => this.frame(now))
  }

  private resize(host: HTMLElement) {
    const w = host.clientWidth, h = host.clientHeight
    if (!w || !h) return
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
  }

  /** Called by React whenever the app state changes. */
  update(s: ViewState) {
    this.target = s
    if (s.shaft !== this.keys.shaft) this.setShaft(s)
    if (reduceMotion) this.cur = { bore: s.bore, width: s.width }
    this.syncBearing(s)
    this.syncHousing(true)
  }

  private setShaft(s: ViewState) {
    this.keys.shaft = s.shaft
    const rg = ranges(s.shaft), r = s.shaft / 2
    const SR = r + (rg.boreMin / 2 - r) * 0.6
    const RO = rg.boreMax / 2 + Math.max(6, s.shaft * 0.3)
    const RF = RO + Math.max(8, s.shaft * 0.35)
    const HL = Math.max(rg.widthMax / 2 + 6, s.shaft * 1.1)
    this.dims = { SR, RO, RF, HL, FL: Math.max(6, HL * 0.3), shaftHalf: HL + 1.3 * s.shaft + 14, scale: RF / 56 }
    this.cur = { bore: s.bore, width: s.width }
    dispose(this.shaftG)
    const h = this.dims.shaftHalf, c = Math.min(0.8, r * 0.1)
    this.shaftG = revolve([[1e-4, -h], [r - c, -h], [r, -h + c], [r, h - c], [r - c, h], [1e-4, h]], this.M.shaft, 0, Math.PI * 2, 96)
    this.asm.add(this.shaftG)
    const k = this.dims.scale
    this.key.position.set(90 * k, 170 * k, 120 * k)
    Object.assign(this.key.shadow.camera, { left: -140 * k, right: 140 * k, top: 140 * k, bottom: -140 * k, near: 1, far: 600 * k })
    this.key.shadow.camera.updateProjectionMatrix()
    this.ground.position.y = -(RF + 10)
    this.controls.minDistance = 90 * k
    this.controls.maxDistance = 900 * k
    this.home(true)
    this.keys.housing = ''
    this.keys.bearing = ''
  }

  private span(): [number, number] {
    return this.target?.cut ? [PHI_C + Math.PI / 4, Math.PI * 1.5] : [0, Math.PI * 2]
  }

  private solid(pts: P[], mat: THREE.Material, capMat: THREE.Material) {
    const [p0, pl] = this.span(), g = new THREE.Group()
    g.add(revolve(pts, mat, p0, pl, 128))
    if (this.target?.cut) g.add(cap(pts, capMat, p0), cap(pts, capMat, p0 + pl))
    return g
  }

  /** Rebuild the housing and the interference volume from the current (animated) bore and width. */
  private syncHousing(force = false) {
    const s = this.target
    if (!s) return
    const { bore, width } = this.cur
    const key = `${bore.toFixed(3)}|${width.toFixed(3)}|${s.cut}|${s.shaft}`
    if (!force && key === this.keys.housing) return
    if (key !== this.keys.housing) {
      this.keys.housing = key
      const { SR, RO, RF, HL, FL } = this.dims
      const R = bore / 2, h = width / 2, c = 1
      ;(this.M.cap.map as THREE.Texture).repeat.set(1 / (7 * this.dims.scale), 1 / (7 * this.dims.scale))
      dispose(this.housingG)
      const g = new THREE.Group()
      g.add(this.solid([[SR, HL], [SR, h], [R, h], [R, -h], [SR, -h], [SR, -HL], [RF - c, -HL], [RF, -HL + c], [RF, -HL + FL], [RO, -HL + FL], [RO, HL - c], [RO - c, HL]], this.M.housing, this.M.cap))
      const br = (RF - RO) * 0.33, bolt = new THREE.CylinderGeometry(br, br, br * 0.85, 6)
      for (const k of s.cut ? [1, 2, 3] : [0, 1, 2, 3]) {
        const a = PHI_C + (k * Math.PI) / 2, m = new THREE.Mesh(bolt, this.M.bolt), rr = (RO + RF) / 2
        m.position.set(rr * Math.sin(a), -HL + FL + br * 0.42, rr * Math.cos(a))
        m.rotation.y = a
        m.castShadow = true
        g.add(m)
      }
      this.housingG = g
      this.asm.add(g)
    }
    // interference: where the bearing and the housing occupy the same space
    dispose(this.interG)
    this.interG = null
    const b = s.bearing
    let hit = false
    if (b) {
      const D2 = b.D / 2, reg: number[][] = []
      if (b.D > bore + 1e-6) {
        const y = Math.min(b.B, width) / 2
        reg.push([bore / 2, D2, -y, y])
      }
      if (b.B > width + 1e-6) reg.push([this.dims.SR, D2, width / 2, b.B / 2], [this.dims.SR, D2, -b.B / 2, -width / 2])
      if (reg.length) {
        hit = true
        const g = new THREE.Group()
        for (const [r0, r1, y0, y1] of reg) g.add(this.solid([[r0, y0], [r1, y0], [r1, y1], [r0, y1]], this.M.inter, this.M.inter))
        g.visible = !this.slide
        this.interG = g
        this.asm.add(g)
      }
    }
    for (const m of [this.M.housing, this.M.cap, this.M.bolt]) {
      if (m.transparent !== hit) {
        m.transparent = hit
        m.opacity = hit ? 0.3 : 1
        m.depthWrite = !hit
        m.needsUpdate = true
      }
    }
  }

  private syncBearing(s: ViewState) {
    const key = s.bearing ? `${s.bearing.id}|${s.bearingFits}` : ''
    if (key === this.keys.bearing) return
    const prevId = this.keys.bearing.split('|')[0]
    this.keys.bearing = key
    dispose(this.bearingG)
    this.bearingG = null
    if (!s.bearing) return
    const b = s.bearing, ok = s.bearingFits
    const cage = b.type === 'ac' ? this.M.poly : b.type === 'cr' ? this.M.brass : this.M.stamped
    const g = buildBearing(b, ok ? { ring: this.M.ring, roll: this.M.roll, cage } : { ring: this.M.bad, roll: this.M.badRoll, cage: this.M.bad })
    this.bearingG = g
    this.asm.add(g)
    if (b.id !== prevId && !reduceMotion) {
      this.slide = { t0: performance.now(), dist: this.dims.HL * 3 }
      g.position.y = this.slide.dist
    }
  }

  // ---------- camera ----------
  home(instant = false) {
    const fit = Math.max(1, 1.2 / (this.camera.aspect || 1)) // narrow screens: step back so the housing stays in frame
    const pos = HOME_DIR.clone().multiplyScalar(240 * this.dims.scale * fit)
    this.controls.target.set(0, 0, 0)
    if (instant || reduceMotion) {
      this.camera.position.copy(pos)
      this.camera.lookAt(0, 0, 0)
    } else this.snap(HOME_DIR.clone(), pos.length())
  }

  snap(dir: THREE.Vector3, dist?: number) {
    const off = this.camera.position.clone().sub(this.controls.target)
    const from = off.clone().normalize(), to = dir.clone().normalize()
    if (Math.abs(to.y) > 0.999) to.set(0, Math.sign(to.y), 0.002).normalize()
    const d = dist ?? off.length()
    if (reduceMotion) {
      this.camera.position.copy(this.controls.target).addScaledVector(to, d)
      this.camera.lookAt(this.controls.target)
      return
    }
    this.snapAnim = { from, q: new THREE.Quaternion().setFromUnitVectors(from, to), dist: d, t0: performance.now() }
  }

  private makeGizmo(gc: HTMLCanvasElement) {
    const r = new THREE.WebGLRenderer({ canvas: gc, antialias: true, alpha: true })
    r.setPixelRatio(Math.min(devicePixelRatio, 2))
    r.setSize(120, 120, false)
    const s = new THREE.Scene(), c = new THREE.OrthographicCamera(-1.5, 1.5, 1.5, -1.5, 0.1, 10), hits: THREE.Sprite[] = []
    const label = (txt: string, col: string, solid: boolean) => {
      const cv = document.createElement('canvas')
      cv.width = cv.height = 128
      const x = cv.getContext('2d')!
      x.beginPath()
      x.arc(64, 64, 56, 0, 7)
      x.fillStyle = solid ? col : col + '55'
      x.fill()
      x.lineWidth = 8
      x.strokeStyle = col
      x.stroke()
      if (txt) {
        x.fillStyle = '#fff'
        x.font = '700 66px "Hanken Grotesk", system-ui, sans-serif'
        x.textAlign = 'center'
        x.textBaseline = 'middle'
        x.fillText(txt, 64, 68)
      }
      const t = new THREE.CanvasTexture(cv)
      t.colorSpace = THREE.SRGBColorSpace
      return new THREE.Sprite(new THREE.SpriteMaterial({ map: t }))
    }
    const axes: [string, [number, number, number], string][] = [['X', [1, 0, 0], '#d6393e'], ['Y', [0, 1, 0], '#2b8f52'], ['Z', [0, 0, 1], '#3466d6']]
    for (const [l, v, col] of axes) {
      const d = new THREE.Vector3(...v)
      const ln = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.78, 12), new THREE.MeshBasicMaterial({ color: col }))
      ln.position.copy(d).multiplyScalar(0.39)
      ln.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)
      s.add(ln)
      const p = label(l, col, true)
      p.position.copy(d)
      p.scale.setScalar(0.56)
      p.userData = { dir: d, s: 0.56 }
      const n = label('', col, false)
      n.position.copy(d).negate()
      n.scale.setScalar(0.34)
      n.userData = { dir: d.clone().negate(), s: 0.34 }
      s.add(p, n)
      hits.push(p, n)
    }
    s.add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 8), new THREE.MeshBasicMaterial({ color: 0x777777 })))
    const rc = new THREE.Raycaster()
    const pick = (e: PointerEvent | MouseEvent) => {
      const b = gc.getBoundingClientRect()
      rc.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), c)
      return rc.intersectObjects(hits)[0]
    }
    let hov: THREE.Object3D | null = null
    gc.addEventListener('pointermove', (e) => {
      const o = pick(e)?.object ?? null
      if (hov && hov !== o) hov.scale.setScalar(hov.userData.s)
      hov = o
      if (o) o.scale.setScalar(o.userData.s * 1.18)
      gc.style.cursor = o ? 'pointer' : 'default'
    })
    gc.addEventListener('pointerleave', () => {
      if (hov) hov.scale.setScalar(hov.userData.s)
      hov = null
    })
    gc.addEventListener('click', (e) => {
      const h = pick(e)
      if (h) this.snap(h.object.userData.dir)
    })
    gc.addEventListener('keydown', (e) => {
      const k = ({ x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] } as Record<string, number[]>)[e.key.toLowerCase()]
      if (k) {
        e.preventDefault()
        this.snap(new THREE.Vector3(k[0], k[1], k[2]).multiplyScalar(e.shiftKey ? -1 : 1))
      }
    })
    return { r, s, c }
  }

  private frame(now: number) {
    const ease = (k: number) => 1 - Math.pow(1 - k, 3)
    const s = this.target
    // ease the housing toward its target size so auto-fit visibly grows the housing
    if (s && (Math.abs(this.cur.bore - s.bore) > 0.01 || Math.abs(this.cur.width - s.width) > 0.01)) {
      this.cur.bore += (s.bore - this.cur.bore) * 0.22
      this.cur.width += (s.width - this.cur.width) * 0.22
      if (Math.abs(this.cur.bore - s.bore) <= 0.01) this.cur.bore = s.bore
      if (Math.abs(this.cur.width - s.width) <= 0.01) this.cur.width = s.width
      this.syncHousing()
    }
    if (this.slide && this.bearingG) {
      const k = ease(Math.min(1, (now - this.slide.t0) / 420))
      this.bearingG.position.y = this.slide.dist * (1 - k)
      if (k >= 1) {
        this.slide = null
        if (this.interG) this.interG.visible = true
      }
    }
    if (this.snapAnim) {
      const a = this.snapAnim, k = ease(Math.min(1, (now - a.t0) / 520))
      const q = new THREE.Quaternion().slerp(a.q, k)
      this.camera.position.copy(this.controls.target).addScaledVector(a.from.clone().applyQuaternion(q), a.dist)
      this.camera.lookAt(this.controls.target)
      if (k >= 1) this.snapAnim = null
    } else this.controls.update()
    if (!reduceMotion) this.M.inter.emissiveIntensity = 0.55 + 0.45 * Math.sin(now / 180)
    this.renderer.render(this.scene, this.camera)
    const g = this.gizmo
    g.c.position.set(0, 0, 4).applyQuaternion(this.camera.quaternion)
    g.c.quaternion.copy(this.camera.quaternion)
    g.r.render(g.s, g.c)
  }

  dispose() {
    this.renderer.setAnimationLoop(null)
    this.ro.disconnect()
    this.controls.dispose()
    dispose(this.asm)
    this.renderer.dispose()
    this.gizmo.r.dispose()
  }
}

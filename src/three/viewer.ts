// 3D view (R5, style guide §12): shaft, housing (outside Ø grows with the bore), tried bearing with
// interference volume, cutaway with hatched caps, preset views with eased camera moves, axis widget.
// D12: rings are steel by default; the overlap is solid conflict amber drawn with a polygon offset so it never
// z-fights the outer ring or the housing bore it shares faces with, and it pulses softly while the mouse is on it.
// Plain three.js, no React. Colors come from tokens (token()) or catalog material data; never typed here.
// Ported from the reference cutaway written during planning (see git history).
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { type Bearing, type Material } from '../lib/catalog'
import { outsideDiameter } from '../lib/housing'
import { SHAFT_LENGTH_MM } from '../lib/weight'
import { AXIS_RGB, type Display } from '../styles/display'
import { token } from '../styles/token'

export type Cam = 'iso' | 'front' | 'right' | 'top' | 'bottom' | 'back' | 'left'

export interface Scene3D {
  shaft: number
  bore: number
  width: number
  shaftMat: Material
  housingMat: Material
  /** Rolling elements and cage use this catalog material (stainless steel). */
  steel: Material
  tried: Bearing | null
  fits: boolean
}

const VIEWS: Record<Cam, [number, number, number]> = {
  iso: [1, 0.75, 1], front: [0, 0, 1], right: [1, 0, 0], top: [0, 1, 0.0001], left: [-1, 0, 0], back: [0, 0, -1], bottom: [0, -1, 0.0001],
}
const TAU = Math.PI * 2
const reduceMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const col = (c: string) => new THREE.Color(c)

export class Viewer {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private cam = new THREE.PerspectiveCamera(35, 1, 1, 4000)
  private controls: OrbitControls
  private grp = new THREE.Group()
  private axScene = new THREE.Scene()
  private axCam = new THREE.OrthographicCamera(-1.6, 1.6, 1.6, -1.6, 0.1, 10)
  private tween: { from: THREE.Vector3; to: THREE.Vector3; t0: number; ms: number } | null = null
  private view: Cam = 'iso'
  private state: Scene3D | null = null
  private display: Display | null = null
  private raf = 0
  private ro: ResizeObserver
  private frames = 0
  private lastFps = performance.now()
  private hatch = new Map<string, THREE.CanvasTexture>()
  private envTex: THREE.Texture
  private overlapMat: THREE.MeshStandardMaterial | null = null
  private overlapObjs = new Set<THREE.Object3D>()
  private ray = new THREE.Raycaster()
  private hot = false
  /** Current overlap glow; eases toward the pulse while hovered and back to 0 after, so it never snaps. */
  private glow = 0
  private lastT = 0
  onFps: ((fps: number) => void) | null = null
  /** The user orbited, panned or zoomed: the camera is no longer at a preset view. */
  onUserMove: (() => void) | null = null
  private dragging = false

  constructor(private host: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true })
    this.renderer.setPixelRatio(Math.min(2, devicePixelRatio))
    this.renderer.autoClear = false
    this.renderer.domElement.setAttribute('data-testid', 'drawing-3d-canvas')
    host.prepend(this.renderer.domElement)
    this.controls = new OrbitControls(this.cam, this.renderer.domElement)
    this.controls.enableDamping = true
    // Our own wheel zoom (below): OrbitControls r160 moves a fixed 5% per wheel event whatever the scroll
    // amount, and only toward the center, so trackpads and mouse wheels both felt stepped and slow.
    this.controls.enableZoom = false
    // A press alone isn't a move; the first camera change during a press is (damping after release isn't).
    this.controls.addEventListener('start', () => {
      this.dragging = true
    })
    this.controls.addEventListener('change', () => {
      if (!this.dragging) return
      this.dragging = false
      this.tween = null
      this.onUserMove?.()
    })
    this.controls.addEventListener('end', () => {
      this.dragging = false
    })
    const pmrem = new THREE.PMREMGenerator(this.renderer)
    this.envTex = pmrem.fromScene(new RoomEnvironment(this.renderer), 0.04).texture
    this.scene.environment = this.envTex
    pmrem.dispose()
    const white = col(token('color-bg-surface'))
    this.scene.add(new THREE.HemisphereLight(white, col(token('color-line')), 0.4))
    const key = new THREE.DirectionalLight(white, 0.8)
    key.position.set(80, 120, 100)
    this.scene.add(key)
    
    this.grp.rotation.z = -Math.PI / 2 // lathe axis (local Y) → world X: the shaft runs along X
    this.scene.add(this.grp)
    this.renderer.domElement.addEventListener('pointermove', this.onPointer)
    this.renderer.domElement.addEventListener('pointerleave', this.onLeave)
    this.renderer.domElement.addEventListener('wheel', this.onWheel, { passive: false })
    this.ro = new ResizeObserver(() => this.resize())
    this.ro.observe(host)
    this.resize()
    this.raf = requestAnimationFrame(this.loop)
  }

  update(s: Scene3D, d: Display) {
    const first = !this.state
    this.state = s
    this.display = d
    this.build()
    if (first) this.setView(this.view, true)
  }

  setView(v: Cam, instant = false) {
    const changedEnd = (v === 'right' || v === 'left') !== (this.view === 'right' || this.view === 'left')
    this.view = v
    if (changedEnd) this.build()
    const dist = 2.4 * Math.max(62, this.state ? outsideDiameter(this.state.bore) : 62)
    const to = new THREE.Vector3(...VIEWS[v]).normalize().multiplyScalar(dist)
    const ms = this.display ? Number(this.display.cameraMs) : 400
    this.controls.target.set(0, 0, 0)
    // Drop any orbit momentum left from the user's last drag, or it would push the camera off the preset.
    this.controls.enableDamping = false
    this.controls.update()
    this.controls.enableDamping = true
    if (instant || reduceMotion() || !ms) {
      this.tween = null
      this.cam.position.copy(to)
      return
    }
    this.tween = { from: this.cam.position.clone(), to, t0: performance.now(), ms }
  }

  dispose() {
    cancelAnimationFrame(this.raf)
    this.renderer.domElement.removeEventListener('pointermove', this.onPointer)
    this.renderer.domElement.removeEventListener('pointerleave', this.onLeave)
    this.renderer.domElement.removeEventListener('wheel', this.onWheel)
    this.ro.disconnect()
    this.clear()
    this.hatch.forEach((t) => t.dispose())
    this.envTex.dispose()
    this.controls.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }

  /** Hover test for the overlap pulse: the overlap must be the nearest surface under a mouse pointer. */
  private onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !this.overlapObjs.size) return this.setHot(false)
    const rect = this.renderer.domElement.getBoundingClientRect()
    this.ray.setFromCamera(new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1), this.cam)
    const hits = this.ray.intersectObjects(this.grp.children, true)
    // The overlap shares faces with the outer ring and the housing bore, so count a tie (within 0.05 mm) as a hit.
    this.setHot(!!hits.length && hits.some((h) => h.distance <= hits[0].distance + 0.05 && this.overlapObjs.has(h.object)))
  }

  private onLeave = () => this.setHot(false)

  /** Smooth zoom toward the cursor, proportional to the scroll amount; trackpad pinch (ctrlKey) is faster. */
  private onWheel = (e: WheelEvent) => {
    e.preventDefault()
    this.tween = null
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY
    const off = this.cam.position.clone().sub(this.controls.target)
    const dist = off.length()
    const size = Math.max(62, this.state ? outsideDiameter(this.state.bore) : 62)
    const next = THREE.MathUtils.clamp(dist * Math.exp(dy * (e.ctrlKey ? 0.01 : 0.0015)), size * 0.6, size * 8)
    const k = next / dist
    if (Math.abs(k - 1) < 1e-4) return
    // Zoom about the point under the cursor on the plane through the orbit target, facing the camera.
    const rect = this.renderer.domElement.getBoundingClientRect()
    this.ray.setFromCamera(new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1), this.cam)
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(off.normalize(), this.controls.target)
    const p = this.ray.ray.intersectPlane(plane, new THREE.Vector3()) ?? this.controls.target.clone()
    this.cam.position.sub(p).multiplyScalar(k).add(p)
    this.controls.target.sub(p).multiplyScalar(k).add(p)
    this.onUserMove?.()
  }

  private setHot(on: boolean) {
    this.hot = on
  }

  private resize() {
    const w = this.host.clientWidth
    const h = this.host.clientHeight
    if (!w || !h) return
    this.renderer.setSize(w, h, false)
    this.cam.aspect = w / h
    this.cam.updateProjectionMatrix()
  }

  private cutLen() {
    const d = this.display!
    const end = this.view === 'right' || this.view === 'left'
    if (d.cutaway === 'none' || (end && d.closeCutawayEndViews === 'yes')) return TAU // D8
    return d.cutaway === 'half' ? Math.PI : Math.PI * 1.5
  }

  private hatchTex(fill: string) {
    let t = this.hatch.get(fill)
    if (t) return t
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const x = c.getContext('2d')!
    x.fillStyle = fill
    x.fillRect(0, 0, 64, 64)
    x.strokeStyle = token('color-line')
    x.lineWidth = 3
    for (let i = -64; i < 128; i += 16) {
      x.beginPath()
      x.moveTo(i, 64)
      x.lineTo(i + 64, 0)
      x.stroke()
    }
    t = new THREE.CanvasTexture(c)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.colorSpace = THREE.SRGBColorSpace
    this.hatch.set(fill, t)
    return t
  }

  private mat(color: string, metal: boolean, opts: THREE.MeshStandardMaterialParameters = {}) {
    const d = this.display!
    return new THREE.MeshStandardMaterial({
      color: col(color), metalness: metal ? Number(d.metalness) : 0, roughness: metal ? Number(d.roughness) : 0.7, side: THREE.DoubleSide, ...opts,
    })
  }

  /** A revolved rectangle (r0..r1 radially, w wide), with section caps where the cutaway slices it:
   *  hatched in capColor, or plain in the given material (the overlap). */
  private ring(r0: number, r1: number, w: number, m: THREE.Material, phiL: number, cap: string | THREE.Material | null) {
    const pts = [new THREE.Vector2(r0, -w / 2), new THREE.Vector2(r1, -w / 2), new THREE.Vector2(r1, w / 2), new THREE.Vector2(r0, w / 2), new THREE.Vector2(r0, -w / 2)]
    const g = new THREE.Group()
    g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 96, 0, phiL), m))
    if (phiL < TAU - 1e-3 && cap) {
      const sp = Number(this.display!.hatchSpacingMm) * 4
      for (const ph of [0, phiL]) {
        let cm: THREE.Material
        if (typeof cap === 'string') {
          const t = this.hatchTex(cap).clone()
          t.needsUpdate = true
          t.repeat.set((r1 - r0) / sp, w / sp)
          cm = new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, metalness: 0.1, roughness: 0.8 })
        } else cm = cap
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(r1 - r0, w), cm)
        mesh.position.set((Math.sin(ph) * (r0 + r1)) / 2, 0, (Math.cos(ph) * (r0 + r1)) / 2)
        mesh.rotation.y = ph - Math.PI / 2
        g.add(mesh)
      }
    }
    return g
  }

  private clear() {
    this.overlapMat = null
    this.overlapObjs.clear()
    this.hot = false
    const seen = new Set<THREE.Material>()
    this.grp.traverse((o) => {
      const m = o as THREE.Mesh
      m.geometry?.dispose()
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []
      mats.forEach((x) => {
        if (seen.has(x)) return
        seen.add(x)
        ;(x as THREE.MeshStandardMaterial).map?.dispose()
        x.dispose()
      })
    })
    this.grp.clear()
  }

  private build() {
    const s = this.state
    const d = this.display
    if (!s || !d) return
    this.clear()
    const L = this.cutLen()
    const O = outsideDiameter(s.bore)
    this.grp.add(new THREE.Mesh(new THREE.CylinderGeometry(s.shaft / 2, s.shaft / 2, SHAFT_LENGTH_MM, 64), this.mat(s.shaftMat.color, s.shaftMat.metal)))
    this.grp.add(this.ring(s.bore / 2, O / 2, s.width, this.mat(s.housingMat.color, s.housingMat.metal), L, s.housingMat.color))
    const b = s.tried
    if (b) {
      const status = token(s.fits ? 'color-fit' : 'color-conflict')
      const ringColor =
        d.bearingColor === 'status' ? status : d.bearingColor === 'tint' ? `#${col(s.steel.color).lerp(col(status), 0.4).getHexString()}` : s.steel.color
      const t = ((b.D - b.d) / 2) * 0.28
      const rm = this.mat(ringColor, true)
      this.grp.add(this.ring(b.d / 2, b.d / 2 + t, b.B, rm, L, ringColor))
      this.grp.add(this.ring(b.D / 2 - t, b.D / 2, b.B, rm, L, ringColor))
      const pr = (b.d + b.D) / 4
      const br = ((b.D - b.d) / 2) * 0.32
      const n = Math.max(6, Math.floor((TAU * pr) / (br * 2.3)))
      const bm = this.mat(s.steel.color, true)
      const sphere = new THREE.SphereGeometry(br, 20, 14)
      for (let i = 0; i < n; i++) {
        const a = ((i + 0.5) / n) * TAU
        if (a > L) continue
        const ball = new THREE.Mesh(sphere, bm)
        ball.position.set(Math.sin(a) * pr, 0, Math.cos(a) * pr)
        this.grp.add(ball)
      }
      if (!s.fits) {
        // Solid, and pulled toward the camera in the depth test so it wins over the faces it shares (no flicker).
        const conflict = token('color-conflict')
        const im = this.mat(conflict, false, { emissive: col(token('color-conflict-light')), emissiveIntensity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
        this.overlapMat = im
        const parts: THREE.Object3D[] = []
        if (b.D > s.bore) parts.push(this.ring(s.bore / 2, b.D / 2, Math.min(b.B, s.width) + 0.2, im, L, im))
        if (b.B > s.width) {
          const e = (b.B - s.width) / 2
          for (const sg of [-1, 1]) {
            const r = this.ring(b.d / 2, b.D / 2, e, im, L, im)
            r.position.y = sg * (s.width / 2 + e / 2)
            parts.push(r)
          }
        }
        parts.forEach((p) => {
          p.traverse((o) => this.overlapObjs.add(o))
          this.grp.add(p)
        })
      }
    }
    this.renderer.setClearColor(col(token('color-bg-app')))
    this.buildAxes()
  }

  private sprite(text: string, color: string) {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const x = c.getContext('2d')!
    x.font = `${token('weight-semibold')} 40px ${token('font-sans')}`
    x.fillStyle = color
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    x.fillText(text, 32, 34)
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false }))
    s.scale.set(0.55, 0.55, 1)
    return s
  }

  private buildAxes() {
    this.axScene.traverse((o) => {
      const m = o as THREE.Mesh
      m.geometry?.dispose()
      ;(m.material as THREE.SpriteMaterial | undefined)?.map?.dispose()
      ;(m.material as THREE.Material | undefined)?.dispose?.()
    })
    this.axScene.clear()
    const rgb = this.display?.axisWidget === 'rgb'
    ;(
      [
        [1, 0, 0, 'X'],
        [0, 1, 0, 'Y'],
        [0, 0, 1, 'Z'],
      ] as const
    ).forEach((a, i) => {
      const c = rgb ? AXIS_RGB[i] : token('color-line-strong')
      const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(a[0], a[1], a[2])])
      this.axScene.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: col(c) })))
      const s = this.sprite(a[3], c)
      s.position.set(a[0] * 1.3, a[1] * 1.3, a[2] * 1.3)
      this.axScene.add(s)
    })
  }

  /** Overlap glow toward conflict-light while hovered: a slow breath between 0.05 and 0.25 over --dur-pulse; steady 0.15 when motion is reduced. */
  private pulse(now: number) {
    const period = parseFloat(token('dur-pulse'))
    if (!period || reduceMotion()) return 0.15
    const k = 0.5 - 0.5 * Math.cos((TAU * now) / period)
    return 0.05 + 0.2 * k
  }

  /** Eases the glow toward its target (time constant --dur-pulse / 6), so crossing shared faces or entering and leaving never flashes. */
  private ease(now: number) {
    const dt = Math.min(100, now - (this.lastT || now))
    this.lastT = now
    const target = this.hot ? this.pulse(now) : 0
    const tau = parseFloat(token('dur-pulse')) / 6
    this.glow = !tau || reduceMotion() ? target : this.glow + (target - this.glow) * (1 - Math.exp(-dt / tau))
    return this.glow
  }

  private loop = (now: number) => {
    this.raf = requestAnimationFrame(this.loop)
    if (this.tween) {
      const k = Math.min(1, (now - this.tween.t0) / this.tween.ms)
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2
      this.cam.position.lerpVectors(this.tween.from, this.tween.to, e)
      if (k >= 1) this.tween = null
    }
    this.controls.update()
    if (this.overlapMat) this.overlapMat.emissiveIntensity = this.ease(now)
    const w = this.host.clientWidth
    const h = this.host.clientHeight
    const r = this.renderer
    r.setScissorTest(false)
    r.setViewport(0, 0, w, h)
    r.clear()
    r.render(this.scene, this.cam)
    const sz = 88
    this.axCam.position.copy(this.cam.position).sub(this.controls.target).normalize().multiplyScalar(4)
    this.axCam.up.copy(this.cam.up)
    this.axCam.lookAt(0, 0, 0)
    r.setScissorTest(true)
    r.setScissor(8, 8, sz, sz)
    r.setViewport(8, 8, sz, sz)
    r.clearDepth()
    r.render(this.axScene, this.axCam)
    this.frames++
    if (now - this.lastFps > 500) {
      this.onFps?.(Math.round((this.frames * 1000) / (now - this.lastFps)))
      this.frames = 0
      this.lastFps = now
    }
  }
}

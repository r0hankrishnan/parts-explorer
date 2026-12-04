// Handle dragging for the 2D drawing (CLAUDE.md rule 6, style guide §9, D10).
// - pointer → mm with getScreenCTM().inverse() on every move (no drift when the window resizes)
// - pointer capture on the <svg>, not the handle, so re-renders never drop the pointer and a release outside the window ends the drag
// - while dragging the handle follows the cursor exactly (raw mm); values use Math.round(mm); the handle snaps on release
import { useCallback, useRef, useState, type PointerEvent as RPointerEvent, type RefObject } from 'react'
import { flushSync } from 'react-dom'
import { report } from '../debug/debugBus'
import { clientToMm } from './geometry'

export type HandleKind = 'bore' | 'width'

export interface DragState {
  kind: HandleKind
  /** Cursor position along the handle's axis, in mm of bore or width (clamped, not rounded). */
  raw: number
}

interface Options {
  /** Map a pointer position (mm) to the clamped raw value for this handle. */
  toValue: (kind: HandleKind, p: { x: number; y: number }) => number
  onStart: (kind: HandleKind) => void
  /** Called with the rounded value on every move (the parent ignores repeats). */
  onValue: (kind: HandleKind, value: number) => void
  onEnd: (kind: HandleKind) => void
}

export function useSvgDrag(svgRef: RefObject<SVGSVGElement>, o: Options) {
  const [drag, setDrag] = useState<DragState | null>(null)
  const active = useRef<{ kind: HandleKind; pointerId: number } | null>(null)
  const opts = useRef(o)
  opts.current = o

  const end = useCallback(() => {
    const a = active.current
    if (!a) return
    active.current = null
    const svg = svgRef.current
    if (svg?.hasPointerCapture?.(a.pointerId)) svg.releasePointerCapture(a.pointerId)
    setDrag(null)
    opts.current.onEnd(a.kind)
  }, [svgRef])

  const onPointerDown = useCallback(
    (e: RPointerEvent<SVGSVGElement>) => {
      if (e.button !== 0) return
      const el = (e.target as Element).closest('[data-handle]')
      const svg = svgRef.current
      if (!el || !svg) return
      const kind = el.getAttribute('data-handle') as HandleKind
      e.preventDefault()
      svg.setPointerCapture(e.pointerId)
      active.current = { kind, pointerId: e.pointerId }
      ;(el as SVGGElement).focus({ preventScroll: true })
      opts.current.onStart(kind)
      const p = clientToMm(svg, e.clientX, e.clientY)
      if (p) setDrag({ kind, raw: opts.current.toValue(kind, p) })
    },
    [svgRef],
  )

  const onPointerMove = useCallback(
    (e: RPointerEvent<SVGSVGElement>) => {
      const a = active.current
      const svg = svgRef.current
      if (!a || !svg || e.pointerId !== a.pointerId) return
      const t0 = performance.now()
      const p = clientToMm(svg, e.clientX, e.clientY)
      if (!p) return
      const raw = opts.current.toValue(a.kind, p)
      // Commit this frame synchronously so the handle, values, list and chart paint together (R4, R7).
      flushSync(() => {
        setDrag({ kind: a.kind, raw })
        opts.current.onValue(a.kind, Math.round(raw))
      })
      const { clientX, clientY } = e
      requestAnimationFrame(() => {
        const vis = svg.querySelector(`[data-handle="${a.kind}"] .handle-vis`)
        const r = vis?.getBoundingClientRect()
        const gapPx = r ? (a.kind === 'bore' ? Math.abs(clientY - (r.top + r.height / 2)) : Math.abs(clientX - (r.left + r.width / 2))) : null
        report({ gapPx, moveMs: performance.now() - t0 })
      })
    },
    [svgRef],
  )

  return {
    drag,
    handlers: { onPointerDown, onPointerMove, onPointerUp: end, onPointerCancel: end, onLostPointerCapture: end },
  }
}

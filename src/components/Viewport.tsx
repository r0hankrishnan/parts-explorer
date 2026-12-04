// React wrapper around the three.js Viewer. AI-assisted (Claude); see ATTRIBUTION.md.
import { useEffect, useRef, useState } from 'react'
import type { Bearing } from '../legacy/adapter'
import { fmt } from '../legacy/adapter'
import { Viewer } from '../three/viewer'

interface Props {
  shaft: number
  bore: number
  width: number
  cut: boolean
  bearing: Bearing | null
  bearingFits: boolean
  status: { text: string; kind: 'ok' | 'bad' } | null
  onToggleCut: () => void
}

export function Viewport(p: Props) {
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const gizmo = useRef<HTMLCanvasElement>(null)
  const viewer = useRef<Viewer | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    try {
      viewer.current = new Viewer(host.current!, gizmo.current!, canvas.current!)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'unknown error')
    }
    return () => {
      viewer.current?.dispose()
      viewer.current = null
    }
  }, [])

  useEffect(() => {
    viewer.current?.update({ shaft: p.shaft, bore: p.bore, width: p.width, cut: p.cut, bearing: p.bearing, bearingFits: p.bearingFits })
  }, [p.shaft, p.bore, p.width, p.cut, p.bearing, p.bearingFits])

  return (
    <div className="view" ref={host}>
      <canvas className="main" ref={canvas} aria-label="3D view of the shaft, housing and the bearing being tried. Drag to rotate." />
      <div className="hud">
        <div className="tag" aria-live="polite">
          Shaft <b>{p.shaft} mm</b>, housing bore <b>{fmt(p.bore)} mm</b>, axial space <b>{fmt(p.width)} mm</b>
          {p.bearing && p.status && (
            <>
              <br />
              <b>{p.bearing.id}</b> <span className={p.status.kind}>{p.status.text}</span>
            </>
          )}
        </div>
        <div className="tools">
          <button className="tbtn" aria-pressed={p.cut} onClick={p.onToggleCut}>
            Cutaway
          </button>
          <button className="tbtn" onClick={() => viewer.current?.home()}>
            Reset view
          </button>
        </div>
      </div>
      <p className="help">Drag to rotate. Right-drag to pan. Scroll to zoom. Click an axis to snap the view. The shaft runs along X.</p>
      <canvas className="gizmo" ref={gizmo} tabIndex={0} aria-label="Axis widget. Click X, Y or Z, or press X, Y or Z, to snap the view to that axis. Hold Shift for the opposite side." />
      {error && <p className="fail">The 3D view could not start in this browser ({error}). The tray, sliders and fit checks still work.</p>}
    </div>
  )
}

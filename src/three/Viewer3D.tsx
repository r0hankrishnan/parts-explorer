// React wrapper for the three.js viewer. Loaded with React.lazy so three.js is fetched only when 3D opens.
import { useEffect, useRef } from 'react'
import { report } from '../debug/debugBus'
import { useDisplay } from '../state/displayContext'
import { Viewer, type Cam, type Scene3D } from './viewer'

export interface Viewer3DProps {
  scene: Scene3D
  cam: Cam
  onUnavailable: () => void
}

export default function Viewer3D({ scene, cam, onUnavailable }: Viewer3DProps) {
  const host = useRef<HTMLDivElement>(null)
  const viewer = useRef<Viewer | null>(null)
  const { display } = useDisplay()
  const fail = useRef(onUnavailable)
  fail.current = onUnavailable

  useEffect(() => {
    try {
      const v = new Viewer(host.current!)
      v.onFps = (fps) => report({ fps })
      viewer.current = v
    } catch (e) {
      console.info('3D unavailable:', e)
      fail.current()
    }
    return () => {
      viewer.current?.dispose()
      viewer.current = null
    }
  }, [])

  useEffect(() => {
    viewer.current?.update(scene, display)
  }, [scene, display])

  useEffect(() => {
    viewer.current?.setView(cam)
  }, [cam])

  return <div className="viewer3d" ref={host} data-testid="drawing-3d" role="img" aria-label={`3D cutaway: shaft ${scene.shaft} mm, housing bore ${scene.bore} mm, width ${scene.width} mm${scene.tried ? `, bearing ${scene.tried.id}${scene.fits ? ' fits' : " overlaps the housing"}` : ''}. Drag to orbit, scroll to zoom.`} />
}

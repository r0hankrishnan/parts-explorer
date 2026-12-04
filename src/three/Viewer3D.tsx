// React wrapper for the three.js viewer. Loaded with React.lazy so three.js is fetched only when 3D opens.
import { useEffect, useRef } from 'react'
import { report } from '../debug/debugBus'
import { useDisplay } from '../state/displayContext'
import { Viewer, type Cam, type Scene3D } from './viewer'

export interface Viewer3DProps {
  scene: Scene3D
  cam: Cam
  /** Bumped on every preset click, so clicking the current preset moves the camera back to it. */
  camKey: number
  onUnavailable: () => void
  /** Orbit, pan or zoom by the user: the view is no longer the preset. */
  onUserMove: () => void
}

export default function Viewer3D({ scene, cam, camKey, onUnavailable, onUserMove }: Viewer3DProps) {
  const host = useRef<HTMLDivElement>(null)
  const viewer = useRef<Viewer | null>(null)
  const { display } = useDisplay()
  const fail = useRef(onUnavailable)
  fail.current = onUnavailable
  const moved = useRef(onUserMove)
  moved.current = onUserMove

  useEffect(() => {
    try {
      const v = new Viewer(host.current!)
      v.onFps = (fps) => report({ fps })
      v.onUserMove = () => moved.current()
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
  }, [cam, camKey])

  return <div className="viewer3d" ref={host} data-testid="drawing-3d" role="img" aria-label={`3D cutaway: shaft ${scene.shaft} mm, housing bore ${scene.bore} mm, width ${scene.width} mm${scene.tried ? `, bearing ${scene.tried.id}${scene.fits ? ' fits' : " overlaps the housing"}` : ''}. Drag to orbit, scroll to zoom.`} />
}

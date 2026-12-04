// Dragging a bearing card's grip onto the drawing (R4 drag-and-drop, S1.14). Dropping on the drawing = Try;
// Esc or dropping elsewhere cancels with no change. Uses pointer events (works for mouse, pen and touch).
import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent, type RefObject } from 'react'

export interface CardDrag {
  id: string
  x: number
  y: number
  over: boolean
}

export function useCardDrag(dropRef: RefObject<HTMLElement>, onDrop: (id: string) => void) {
  const [drag, setDrag] = useState<CardDrag | null>(null)
  const cur = useRef<CardDrag | null>(null)
  const dropCb = useRef(onDrop)
  dropCb.current = onDrop

  const inside = (x: number, y: number) => {
    const r = dropRef.current?.getBoundingClientRect()
    return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom
  }

  const set = (d: CardDrag | null) => {
    cur.current = d
    setDrag(d)
  }

  const start = useCallback((id: string, e: RPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    set({ id, x: e.clientX, y: e.clientY, over: false })
  }, [])

  useEffect(() => {
    if (!drag) return
    const move = (e: PointerEvent) => {
      if (!cur.current) return
      set({ ...cur.current, x: e.clientX, y: e.clientY, over: inside(e.clientX, e.clientY) })
    }
    const up = (e: PointerEvent) => {
      const d = cur.current
      set(null)
      if (d && inside(e.clientX, e.clientY)) dropCb.current(d.id)
    }
    const cancel = () => set(null)
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        set(null)
      }
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
      window.removeEventListener('keydown', key)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag !== null])

  return { drag, start }
}

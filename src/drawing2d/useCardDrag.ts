// Dragging a bearing card onto the drawing (R4 drag-and-drop, S1.14). Dropping on the drawing = Try;
// Esc or dropping elsewhere cancels with no change. Clicking a card is the main way to choose it (D13), so the
// drag only starts once the pointer has moved a few pixels; a press that doesn't move stays a click.
import { useCallback, useRef, useState, type PointerEvent as RPointerEvent, type RefObject } from 'react'

export interface CardDrag {
  id: string
  x: number
  y: number
  over: boolean
}

/** Movement (px) that turns a press on a card into a drag. */
const DRAG_THRESHOLD = 5

export function useCardDrag(dropRef: RefObject<HTMLElement>, onDrop: (id: string) => void) {
  const [drag, setDrag] = useState<CardDrag | null>(null)
  const dropCb = useRef(onDrop)
  dropCb.current = onDrop
  const dragged = useRef(false)

  const start = useCallback(
    (id: string, e: RPointerEvent<HTMLElement>) => {
      if (e.button !== 0) return
      e.preventDefault() // no text selection while dragging
      const x0 = e.clientX
      const y0 = e.clientY
      dragged.current = false
      let cur: CardDrag | null = null
      const inside = (x: number, y: number) => {
        const r = dropRef.current?.getBoundingClientRect()
        return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom
      }
      const stop = () => {
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', up)
        window.removeEventListener('pointercancel', stop)
        window.removeEventListener('keydown', key)
        cur = null
        setDrag(null)
      }
      const move = (ev: PointerEvent) => {
        if (!cur && Math.hypot(ev.clientX - x0, ev.clientY - y0) < DRAG_THRESHOLD) return
        dragged.current = true
        cur = { id, x: ev.clientX, y: ev.clientY, over: inside(ev.clientX, ev.clientY) }
        setDrag(cur)
      }
      const up = (ev: PointerEvent) => {
        const drop = !!cur && inside(ev.clientX, ev.clientY)
        stop()
        if (drop) dropCb.current(id)
      }
      const key = (ev: KeyboardEvent) => {
        if (ev.key === 'Escape' && cur) {
          ev.preventDefault()
          stop()
        }
      }
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', up)
      window.addEventListener('pointercancel', stop)
      window.addEventListener('keydown', key)
    },
    [dropRef],
  )

  /** True once after a press that became a drag, so the card's click handler can ignore it. */
  const wasDrag = useCallback(() => {
    const d = dragged.current
    dragged.current = false
    return d
  }, [])

  return { drag, start, wasDrag }
}

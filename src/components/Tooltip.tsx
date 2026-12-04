// Tooltip (style guide §8.11): shows on hover and on focus; text color bg, white caption text, max 240 px.
// The tooltip text describes the wrapped control (aria-describedby on the child element).
// It renders in a layer on top of the page (portal, position: fixed, --z-tooltip), placed from the control's
// rectangle, so no scrolling panel, card or stacking context can clip or cover it. It flips to the other side
// when there's no room and stays inside the window. Esc hides it (WCAG 1.4.13).
import { cloneElement, isValidElement, useEffect, useId, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { tokenPx } from '../styles/token'

type Placement = 'top' | 'bottom'

export function Tooltip({ text, children, placement = 'top', align = 'center', disabled = false }: { text: ReactNode; children: ReactNode; placement?: Placement; align?: 'center' | 'end'; /** Hide while the control's own popover is open. */ disabled?: boolean }) {
  const id = useId()
  const anchor = useRef<HTMLSpanElement>(null)
  const tip = useRef<HTMLSpanElement>(null)
  const [mounted, setMounted] = useState(false)
  // Hover and focus are tracked apart, so moving focus away doesn't hide a tooltip the mouse is still on.
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const open = (hover || focus) && !dismissed && !disabled
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)
  useEffect(() => setMounted(true), [])

  useLayoutEffect(() => {
    if (!open) return setPos(null)
    const place = () => {
      const a = anchor.current?.getBoundingClientRect()
      const t = tip.current?.getBoundingClientRect()
      if (!a || !t) return
      const gap = tokenPx('space-1', 4)
      const edge = tokenPx('space-2', 8)
      const above = a.top - gap - t.height
      const below = a.bottom + gap
      const fitsAbove = above >= edge
      const fitsBelow = below + t.height <= window.innerHeight - edge
      const top = placement === 'top' ? (fitsAbove || !fitsBelow ? above : below) : fitsBelow || !fitsAbove ? below : above
      const want = align === 'end' ? a.right - t.width : a.left + a.width / 2 - t.width / 2
      const left = Math.min(Math.max(edge, want), window.innerWidth - edge - t.width)
      setPos({ top, left })
    }
    place()
    const hide = (e: KeyboardEvent) => e.key === 'Escape' && setDismissed(true)
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    window.addEventListener('keydown', hide)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
      window.removeEventListener('keydown', hide)
    }
  }, [open, placement, align, text])

  const child = isValidElement(children) ? cloneElement(children as ReactElement<{ 'aria-describedby'?: string }>, { 'aria-describedby': id }) : children
  const bubble = (
    <span
      role="tooltip"
      id={id}
      ref={tip}
      className={`tip${open ? ' is-open' : ''}${pos ? ' is-placed' : ''}`}
      style={pos ? { top: pos.top, left: pos.left } : undefined}
    >
      {text}
    </span>
  )
  return (
    <span
      ref={anchor}
      className="tip-wrap"
      onPointerEnter={() => {
        setHover(true)
        setDismissed(false)
      }}
      onPointerLeave={() => setHover(false)}
      onFocus={(e) => {
        // Keyboard focus only: a focus that follows a mouse click (or a panel focusing its Close) shouldn't pin it open.
        if (!(e.target instanceof Element) || !e.target.matches(':focus-visible')) return
        setFocus(true)
        setDismissed(false)
      }}
      onBlur={() => setFocus(false)}
    >
      {child}
      {mounted ? createPortal(bubble, document.body) : bubble}
    </span>
  )
}

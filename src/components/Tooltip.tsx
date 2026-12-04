// Tooltip (style guide §8.11): shows on hover and on focus; text color bg, white caption text, max 240 px.
import { useId, type ReactNode } from 'react'

export function Tooltip({ text, children, placement = 'top' }: { text: ReactNode; children: ReactNode; placement?: 'top' | 'bottom' }) {
  const id = useId()
  return (
    <span className={`tip-wrap tip-${placement}`} aria-describedby={id}>
      {children}
      <span role="tooltip" id={id} className="tip">
        {text}
      </span>
    </span>
  )
}

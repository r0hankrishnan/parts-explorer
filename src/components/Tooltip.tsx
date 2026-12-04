// Tooltip (style guide §8.11): shows on hover and on focus; text color bg, white caption text, max 240 px.
// The tooltip text describes the wrapped control (aria-describedby on the child element).
import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from 'react'

export function Tooltip({ text, children, placement = 'top', align = 'center' }: { text: ReactNode; children: ReactNode; placement?: 'top' | 'bottom'; align?: 'center' | 'end' }) {
  const id = useId()
  const child = isValidElement(children) ? cloneElement(children as ReactElement<{ 'aria-describedby'?: string }>, { 'aria-describedby': id }) : children
  return (
    <span className={`tip-wrap tip-${placement}${align === 'end' ? ' tip-end' : ''}`}>
      {child}
      <span role="tooltip" id={id} className="tip">
        {text}
      </span>
    </span>
  )
}

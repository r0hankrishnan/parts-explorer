// Button (style guide §8.1): primary, secondary, tonal, ghost. Icon 16 px with an 8 px gap.
import type { ButtonHTMLAttributes, ReactNode } from 'react'

export type ButtonVariant = 'primary' | 'secondary' | 'tonal' | 'ghost'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: 'md' | 'sm'
  icon?: ReactNode
  /** Icon-only button: children are omitted; aria-label is required. */
  iconOnly?: boolean
  testid?: string
}

export function Button({ variant = 'secondary', size = 'md', icon, iconOnly, testid, className = '', children, type = 'button', ...rest }: Props) {
  const cls = ['btn', `btn-${variant}`, size === 'sm' ? 'btn-sm' : '', iconOnly ? 'btn-icon' : '', className].filter(Boolean).join(' ')
  return (
    <button type={type} className={cls} data-testid={testid} {...rest}>
      {icon}
      {!iconOnly && children}
    </button>
  )
}

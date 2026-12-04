// Pill (style guide §8.5): Fits, Conflict, New, Type. Never color alone: each has an icon or a word.
import type { ReactNode } from 'react'
import { Checkmark, WarningAlt } from '../ui/icons'

export type PillKind = 'fits' | 'conflict' | 'new' | 'type'

export function Pill({ kind, children, testid }: { kind: PillKind; children?: ReactNode; testid?: string }) {
  return (
    <span className={`pill pill-${kind}`} data-testid={testid}>
      {kind === 'fits' && <Checkmark size={12} aria-hidden="true" />}
      {kind === 'conflict' && <WarningAlt size={12} aria-hidden="true" />}
      {children ?? (kind === 'fits' ? 'Fits' : kind === 'conflict' ? "Doesn't fit" : kind === 'new' ? 'New' : null)}
    </span>
  )
}

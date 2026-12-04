// Banner (style guide §8.12): inline, one line, never a toast. Info or warning.
import type { ReactNode } from 'react'
import { Close, Information, WarningAlt } from '../ui/icons'
import { Tooltip } from './Tooltip'

export function Banner({ kind = 'info', children, onClose, testid }: { kind?: 'info' | 'warning'; children: ReactNode; onClose?: () => void; testid?: string }) {
  return (
    <div className={`banner banner-${kind}`} role={kind === 'warning' ? 'alert' : 'status'} data-testid={testid}>
      {kind === 'info' ? <Information size={16} aria-hidden="true" /> : <WarningAlt size={16} aria-hidden="true" />}
      <span className="banner-text">{children}</span>
      {onClose && (
        <Tooltip text="Close">
          <button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label="Close" onClick={onClose}>
            <Close size={16} aria-hidden="true" />
          </button>
        </Tooltip>
      )}
    </div>
  )
}

// Fix panel (style guide §8.8, R6): reason, the fix, its effect on weights, fit count and outside Ø; Apply fix.
import { grams } from '../lib/format'
import { type TryResult } from '../lib/tryBearing'
import { Close, WarningAlt } from '../ui/icons'
import { fixLine } from '../content/copy'
import { Button } from './Button'
import { Tooltip } from './Tooltip'

export function FixPanel({ t, onApply, onClose }: { t: TryResult; onApply: () => void; onClose: () => void }) {
  const f = t.fix
  if (!f) return null
  return (
    <section className="fix-panel" data-testid="fix-panel" aria-label="Fix">
      <div className="fix-head">
        <h3 className="t-sub fix-title">
          <WarningAlt size={16} aria-hidden="true" />
          <span className="reason-lines">
            {t.reasons.map((r, i) => (
              <span key={r}>{i === 0 ? `${t.bearing.id}: ${r}` : r}</span>
            ))}
          </span>
        </h3>
        <Tooltip text="Close">
          <button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label="Close fix panel" data-testid="fix-close" onClick={onClose}>
            <Close size={16} aria-hidden="true" />
          </button>
        </Tooltip>
      </div>
      <p className="t-body">{fixLine(t)}</p>
      <dl className="fix-rows t-num" aria-live="polite">
        <dt className="t-body">Housing</dt>
        <dd data-testid="fix-housing">
          {grams(f.housingBefore)} → {grams(f.housingAfter)}
        </dd>
        <dt className="t-body">Assembly</dt>
        <dd data-testid="fix-assembly">→ {grams(f.assemblyAfter)}</dd>
        <dt className="t-body">Bearings that fit</dt>
        <dd data-testid="fix-fits">
          {f.fitsBefore} → {f.fitsAfter}
        </dd>
        <dt className="t-body">Outside diameter</dt>
        <dd data-testid="fix-od">{f.odGrows ? `grows to ${f.odAfter} mm` : `stays ${f.odAfter} mm`}</dd>
      </dl>
      <div className="fix-actions">
        <Button variant="primary" testid="apply-fix" onClick={onApply}>
          Apply fix
        </Button>
      </div>
    </section>
  )
}

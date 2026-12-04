// Load panel (style guide §8.8b, D14): shown in the drawing area when the chosen bearing's rating is below the
// load. A space change can't make a bearing stronger, so it lists stronger bearings for this shaft and the
// housing space each needs, with Use (sets that space and chooses the bearing).
import { type Bearing } from '../lib/catalog'
import { num } from '../lib/format'
import { type StrongerOption } from '../lib/loadFix'
import { Close, WarningAlt } from '../ui/icons'
import { Button } from './Button'
import { Tooltip } from './Tooltip'

const needs = (o: StrongerOption, bore: number, width: number) => {
  if (o.fitsNow) return 'Fits now'
  const parts = [o.bore > bore ? `bore ${num(o.bore)} mm` : '', o.width > width ? `width ${num(o.width)} mm` : ''].filter(Boolean)
  return `Needs ${parts.join(', ')}`
}

interface Props {
  bearing: Bearing
  load: number
  shaft: number
  bore: number
  width: number
  options: StrongerOption[]
  onUse: (o: StrongerOption) => void
  onClose: () => void
}

export function LoadPanel(p: Props) {
  return (
    <section className="fix-panel" data-testid="load-panel" aria-label="Load check">
      <div className="fix-head">
        <h3 className="t-sub fix-title">
          <WarningAlt size={16} aria-hidden="true" />
          {p.bearing.id}: rated {p.bearing.Cr} kN, below your {num(p.load)} kN load
        </h3>
        <Tooltip text="Close">
          <button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label="Close load check" data-testid="load-close" onClick={p.onClose}>
            <Close size={16} aria-hidden="true" />
          </button>
        </Tooltip>
      </div>
      {p.options.length === 0 ? (
        <p className="t-body" data-testid="load-none">
          No {num(p.shaft)} mm bearing is rated for {num(p.load)} kN. Lower the load or use a bigger shaft.
        </p>
      ) : (
        <>
          <p className="t-body">A bigger bearing carries more. These are rated for {num(p.load)} kN:</p>
          <ul className="load-options">
            {p.options.map((o) => (
              <li key={o.bearing.id} className="load-option" data-testid={`load-option-${o.bearing.id}`}>
                <span className="t-num">{o.bearing.id}</span>
                <span className="t-num-sm">{o.bearing.Cr} kN</span>
                <span className="t-small muted">{needs(o, p.bore, p.width)}</span>
                <Button variant="secondary" size="sm" testid={`load-use-${o.bearing.id}`} aria-label={`Use ${o.bearing.id}`} onClick={() => p.onUse(o)}>
                  Use
                </Button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

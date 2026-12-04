// Weights panel (style guide §8.9, R3, R6): rows with deltas since the last try (blank when unchanged); "(est.)"; shaft length caption.
import { delta, grams, num } from '../lib/format'
import { SHAFT_LENGTH_MM, type Weights } from '../lib/weight'
import { Tooltip } from './Tooltip'

export function WeightsPanel({ w, ref0, shaft, hasBearing }: { w: Weights; ref0: Weights | null; shaft: number; hasBearing: boolean }) {
  const row = (label: string, key: keyof Omit<Weights, 'bearingEstimate'>, testid: string, big = false) => (
    <div className={`w-row${big ? ' w-total' : ''}`} data-testid={testid}>
      <span className="t-body">{label}</span>
      <span className={big ? 't-num-lg' : 't-num'}>
        {key === 'bearing' && !hasBearing ? <span className="muted">none</span> : grams(w[key])}
        {key === 'bearing' && hasBearing && w.bearingEstimate && ' '}
        {key === 'bearing' && hasBearing && w.bearingEstimate && (
          <Tooltip text="Estimated from size; NSK doesn't list a mass.">
            <span className="muted t-small">
              (est.)<span className="sr-only">, estimated from size</span>
            </span>
          </Tooltip>
        )}
      </span>
      <span className="t-num-sm muted w-delta">{ref0 && Math.round((w[key] - ref0[key]) * 10) !== 0 ? delta(w[key] - ref0[key]) : ''}</span>
    </div>
  )
  return (
    <section className="panel" data-testid="weights" aria-label="Weights">
      <div className="panel-head">
        <h2 className="t-heading">Weights</h2>
      </div>
      <div className="w-rows">
        {row('Shaft', 'shaft', 'w-shaft')}
        {row('Housing', 'housing', 'w-housing')}
        {row('Bearing', 'bearing', 'w-bearing')}
        <hr className="w-div" />
        {row('Assembly', 'assembly', 'w-assembly', true)}
      </div>
      <p className="t-caption muted w-cap">
        Shaft {num(shaft)} × {SHAFT_LENGTH_MM} mm
      </p>
    </section>
  )
}

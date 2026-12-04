// S2 Compare (#compare): up to 3 bearings side by side, each with a small section drawn at the same scale.
import { Pill } from '../components/Pill'
import { Tooltip } from '../components/Tooltip'
import { bearingById, materialByName, shortType, type Bearing } from '../lib/catalog'
import { mountingNotes } from '../content/copy'
import { fitReasons, fits } from '../lib/fit'
import { dims, grams, num } from '../lib/format'
import { bearingMass } from '../lib/weight'
import { type Action, type State } from '../state/store'
import { Close, Information, Launch, WarningAlt, Checkmark } from '../ui/icons'
import { bearingShape } from '../drawing2d/geometry'

export function Compare({ s, dispatch }: { s: State; dispatch: (a: Action) => void }) {
  const items = s.compare.map((id) => bearingById(id)).filter((b): b is Bearing => !!b)
  const maxD = Math.max(40, ...items.map((b) => b.D))
  const maxB = Math.max(20, ...items.map((b) => b.B))
  return (
    <div className="compare-page">
      <div className="compare-head">
        <a className="btn btn-ghost" href="#/" data-testid="back">
          Back to workspace
        </a>
        <h1 className="t-title">Compare</h1>
      </div>
      {items.length === 0 ? (
        <div className="panel compare-empty">
          <p className="t-body">Nothing to compare yet.</p>
          <a className="btn btn-secondary" href="#/" data-testid="back-bearings">
            Back to bearings
          </a>
        </div>
      ) : (
        <div className="compare-cols">
          {items.map((b) => {
            const space = { shaft: s.shaft, bore: s.bore, width: s.width }
            const ok = fits(b, space)
            const reasons = b.d === s.shaft ? fitReasons(b, space) : []
            const m = bearingMass(b)
            return (
              <section key={b.id} className="panel compare-col" data-testid={`cmp-col-${b.id}`} aria-label={b.id}>
                <div className="card-row">
                  <span className="t-num-md">{b.id}</span>
                  <Pill kind="type">{shortType(b.type)}</Pill>
                  {b.d !== s.shaft && <Pill kind="type">For {num(b.d)} mm shaft</Pill>}
                  <span className="card-head-end">
                    <Tooltip text="Remove">
                      <button type="button" className="btn btn-ghost btn-icon btn-sm" data-testid={`cmp-remove-${b.id}`} aria-label={`Remove ${b.id}`} onClick={() => dispatch({ type: 'compare', id: b.id })}>
                        <Close size={16} aria-hidden="true" />
                      </button>
                    </Tooltip>
                  </span>
                </div>
                <BearingSection b={b} maxD={maxD} maxB={maxB} />
                <dl className="compare-dl">
                  <dt className="t-small muted">Size</dt>
                  <dd className="t-num-sm">{dims(b)}</dd>
                  <dt className="t-small muted">Load rating</dt>
                  <dd className="t-num-sm">{b.Cr} kN</dd>
                  <dt className="t-small muted">Mass</dt>
                  <dd className="t-num-sm">
                    {grams(m.g)}
                    {m.estimate ? ' (est.)' : ''}
                  </dd>
                </dl>
                {b.d === s.shaft &&
                  (ok ? (
                    <p className="card-note t-small-m compare-fit">
                      <Checkmark size={16} aria-hidden="true" />
                      Fits current drawing
                    </p>
                  ) : (
                    <p className="card-reason t-small-m">
                      <WarningAlt size={16} aria-hidden="true" />
                      <span className="reason-lines">
                        {reasons.map((r) => (
                          <span key={r}>{r}</span>
                        ))}
                      </span>
                    </p>
                  ))}
                <p className="card-note t-small">
                  <Information size={16} aria-hidden="true" />
                  <span className="reason-lines">
                    {mountingNotes(b, materialByName(s.shaftMat), materialByName(s.housingMat)).map((n) => (
                      <span key={n}>{n}</span>
                    ))}
                  </span>
                </p>
                <div className="card-row card-actions">
                  <a className="btn btn-primary" data-testid={`cmp-link-${b.id}`} href={b.link} target="_blank" rel="noopener noreferrer">
                    {b.linkKind === 'series' ? 'View series page' : 'View catalog page'}
                    <Launch size={16} aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    data-testid={`cmp-try-${b.id}`}
                    onClick={() => {
                      if (b.d !== s.shaft) dispatch({ type: 'shaft', shaft: b.d })
                      dispatch({ type: 'try', id: b.id })
                      location.hash = '#/'
                    }}
                  >
                    Try in workspace
                  </button>
                </div>
              </section>
            )
          })}
        </div>
      )}
      <p className="t-caption muted">Size check only. Confirm load, speed and fits in the NSK catalog.</p>
    </div>
  )
}

/** Small half-section of one bearing; every column uses the same mm scale (viewBox from the largest item). */
function BearingSection({ b, maxD, maxB }: { b: Bearing; maxD: number; maxB: number }) {
  const sh = bearingShape(b.d, b.D)
  const w = maxB + 16
  const h = maxD + 8
  const ring = { fill: 'var(--color-bg-sunken)', stroke: 'var(--color-line-strong)', strokeWidth: 1.5, vectorEffect: 'non-scaling-stroke' } as const
  return (
    <svg className="compare-svg" viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`} role="img" aria-label={`${b.id} section, ${dims(b)}, drawn to scale`}>
      <line x1={-w / 2} x2={w / 2} y1={0} y2={0} stroke="var(--color-line)" strokeWidth={1} vectorEffect="non-scaling-stroke" strokeDasharray="3 1 1 1" />
      {[-1, 1].map((sg) => (
        <g key={sg}>
          <rect x={-b.B / 2} y={sg < 0 ? -(b.d / 2 + sh.t) : b.d / 2} width={b.B} height={sh.t} {...ring} />
          <rect x={-b.B / 2} y={sg < 0 ? -b.D / 2 : b.D / 2 - sh.t} width={b.B} height={sh.t} {...ring} />
          <circle cx={0} cy={sg * sh.pitch} r={sh.ball} fill="var(--color-bg-surface)" stroke="var(--color-line-strong)" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
        </g>
      ))}
    </svg>
  )
}

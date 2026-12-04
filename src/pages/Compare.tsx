// Compare screen: up to three bearings side by side, each drawn to scale against your housing.
// AI-assisted (Claude); see ATTRIBUTION.md.
import { TYPES, byId } from '../legacy/adapter'
import { evaluate, evaluateAll, fmt, type Result } from '../legacy/adapter'
import { MAX_COMPARE, type Action, type State } from '../state'
import { Icon } from '../components/Icon'

export function Compare({ s, dispatch }: { s: State; dispatch: (a: Action) => void }) {
  const items = s.compare.map(byId).filter((b) => b && b.d === s.shaft).map((b) => evaluate(b!, s))
  const pool = evaluateAll(s).filter((r) => !s.compare.includes(r.id)).sort((a, b) => Number(b.fit) - Number(a.fit) || b.C - a.C)
  const maxC = Math.max(1, ...items.map((r) => r.C))
  const bestId = items.filter((r) => r.fit).sort((a, b) => b.C - a.C)[0]?.id
  const scale = Math.max(s.bore, ...items.map((r) => r.D)) / 2

  return (
    <div className="stack">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <h2 className="hero">Compare bearings</h2>
          <p className="lede">Side by side in your {fmt(s.bore)} by {fmt(s.width)} mm housing on a {s.shaft} mm shaft. Each drawing is to the same scale.</p>
        </div>
        {items.length < MAX_COMPARE && pool.length > 0 && (
          <label className="num">
            <span className="sr">Add a bearing to compare</span>
            <select
              className="btn"
              value=""
              onChange={(e) => e.target.value && dispatch({ type: 'toggleCompare', id: e.target.value })}
            >
              <option value="">Add a bearing</option>
              {pool.map((r) => (
                <option key={r.id} value={r.id}>{r.id} ({TYPES[r.type].name}){r.fit ? '' : ', does not fit'}</option>
              ))}
            </select>
          </label>
        )}
      </div>

      {items.length === 0 ? (
        <div className="panel">
          <p className="empty">Nothing to compare yet. Use the plus button on bearings in the Explore tray, or add one from the menu above. You can compare up to {MAX_COMPARE}.</p>
        </div>
      ) : (
        <div className="cmpgrid">
          {items.map((r) => (
            <article key={r.id} className={`panel cmpcard${r.id === bestId && items.length > 1 ? ' best' : ''}`} aria-label={r.id}>
              <div className="st-top">
                <div>
                  <div className="st-type">{TYPES[r.type].name}</div>
                  <div className="st-name">{r.id}</div>
                </div>
                <button className="btn small" aria-label={`Remove ${r.id} from comparison`} onClick={() => dispatch({ type: 'toggleCompare', id: r.id })}>
                  <Icon name="close" size={16} />
                </button>
              </div>
              <div>
                {r.fit ? <span className="pill ok"><Icon name="check" size={14} /> Fits</span> : <span className="pill bad"><Icon name="alert" size={14} /> {r.short[0]}</span>}
                {r.id === bestId && items.length > 1 && <span className="pill ok" style={{ marginLeft: 6 }}>Highest rating that fits</span>}
              </div>
              <Section r={r} bore={s.bore} width={s.width} shaft={s.shaft} scale={scale} />
              <dl className="kv">
                <dt>Outer diameter</dt><dd>{fmt(r.D)} mm</dd>
                <dt>Width</dt><dd>{fmt(r.B)} mm</dd>
                <dt>Spare on bore</dt><dd>{r.overD <= 0 ? `${fmt(-r.overD)} mm` : `${fmt(r.overD)} mm over`}</dd>
                <dt>Spare on width</dt><dd>{r.overB <= 0 ? `${fmt(-r.overB)} mm` : `${fmt(r.overB)} mm over`}</dd>
                <dt>Takes axial load</dt><dd>{TYPES[r.type].takesAxial ? 'Yes' : 'No'}</dd>
                <dt>Dynamic load rating</dt><dd>{fmt(r.C)} kN</dd>
              </dl>
              <div className="meter" aria-hidden="true"><i style={{ width: `${(r.C / maxC) * 100}%` }} /></div>
              <p className="note">{TYPES[r.type].blurb}</p>
              <div className="row">
                <a className="btn dark" href="#explore" onClick={() => dispatch({ type: 'show', id: r.id })}>Try in 3D</a>
                {r.fixable && <button className="btn fix" onClick={() => dispatch({ type: 'autofit', id: r.id })}>Resize housing to fit</button>}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

/** Half cross-section to scale: the housing pocket (dashed) and the bearing, with overlap in red. */
function Section({ r, bore, width, shaft, scale }: { r: Result; bore: number; width: number; shaft: number; scale: number }) {
  const W = 300, H = 150, pad = 14
  const r0 = shaft / 2 - 2 // crop: start the drawing just below the shaft surface
  const k = (H - pad * 2) / (scale - r0) // px per mm
  const cx = W / 2, base = H - pad
  const y = (rad: number) => base - (rad - r0) * k
  const x = (ax: number) => cx + ax * k
  const over = r.overD > 0 || r.overB > 0
  return (
    <div className="section">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Cross-section of ${r.id} in the housing pocket. ${over ? 'Red shows where it overlaps the housing.' : 'It clears the housing.'}`}>
        <rect x={0} y={y(shaft / 2)} width={W} height={base - y(shaft / 2)} fill="var(--plane)" stroke="var(--mute)" strokeWidth={1} />
        <rect x={x(-width / 2)} y={y(bore / 2)} width={width * k} height={(bore / 2 - shaft / 2) * k} fill="none" stroke="var(--ink)" strokeWidth={1.5} strokeDasharray="5 4" />
        <rect x={x(-r.B / 2)} y={y(r.D / 2)} width={r.B * k} height={(r.D / 2 - r.d / 2) * k} fill={over ? 'var(--bad-bg)' : 'var(--plane)'} stroke={over ? 'var(--bad)' : 'var(--ink)'} strokeWidth={2} />
        {r.overD > 0 && <rect x={x(-Math.min(r.B, width) / 2)} y={y(r.D / 2)} width={Math.min(r.B, width) * k} height={(r.D / 2 - bore / 2) * k} fill="var(--bad)" opacity={0.85} />}
        {r.overB > 0 && [-1, 1].map((sgn) => (
          <rect key={sgn} x={sgn < 0 ? x(-r.B / 2) : x(width / 2)} y={y(r.D / 2)} width={((r.B - width) / 2) * k} height={(r.D / 2 - r.d / 2) * k} fill="var(--bad)" opacity={0.85} />
        ))}
        <line x1={0} x2={W} y1={base} y2={base} stroke="var(--mute)" strokeDasharray="12 4 2 4" />
      </svg>
      <p className="note">Dashed: your housing pocket. Solid: the bearing. Red: overlap.</p>
    </div>
  )
}

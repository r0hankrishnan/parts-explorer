// Explore screen: 3D housing, sliders, status of the bearing being tried, what more space buys, and the tray.
// AI-assisted (Claude); see ATTRIBUTION.md.
import { useEffect, useMemo, useRef } from 'react'
import { TYPES, TYPE_ORDER, byId } from '../legacy/adapter'
import { evaluate, evaluateAll, fitCurve, fmt, ranges, upgrades, type Result } from '../legacy/adapter'
import { MAX_COMPARE, type Action, type State } from '../state'
import { Icon } from '../components/Icon'
import { Viewport } from '../components/Viewport'

interface Props { s: State; dispatch: (a: Action) => void }

export function Explore({ s, dispatch }: Props) {
  const rows = useMemo(() => evaluateAll(s), [s])
  const fits = rows.filter((r) => r.fit)
  const shownB = byId(s.shown)
  const shown = shownB && shownB.d === s.shaft ? evaluate(shownB, s) : null
  const rg = ranges(s.shaft)
  const status: { text: string; kind: 'ok' | 'bad' } | null = shown
    ? shown.fit
      ? { text: 'fits', kind: 'ok' }
      : shown.fixable
        ? { text: 'interferes with the housing', kind: 'bad' }
        : { text: 'does not meet your load needs', kind: 'bad' }
    : null

  return (
    <div className="explore">
      <div className="stack">
        <Viewport shaft={s.shaft} bore={s.bore} width={s.width} cut={s.cut} bearing={shown} bearingFits={!!shown?.fit} status={status} onToggleCut={() => dispatch({ type: 'set', patch: { cut: !s.cut } })} />

        <div className="panel sliders">
          <Slider id="bore" label="Housing bore" value={s.bore} unit="mm" min={rg.boreMin} max={rg.boreMax} step={1} dispatch={dispatch} onChange={(v) => dispatch({ type: 'set', patch: { bore: v } })} />
          <Slider id="width" label="Axial space" value={s.width} unit="mm" min={rg.widthMin} max={rg.widthMax} step={0.25} dispatch={dispatch} onChange={(v) => dispatch({ type: 'set', patch: { width: v } })} />
          <Slider id="minC" label="Minimum load rating" value={s.minC} unit="kN" min={0} max={60} step={1} dispatch={dispatch} onChange={(v) => dispatch({ type: 'set', patch: { minC: v } })} />
        </div>

        <Status r={shown} s={s} dispatch={dispatch} />
        <MoreSpace s={s} dispatch={dispatch} fitCount={fits.length} />
      </div>
      <Tray rows={rows} s={s} dispatch={dispatch} />
    </div>
  )
}

function Slider(p: { id: string; label: string; value: number; unit: string; min: number; max: number; step: number; onChange: (v: number) => void; dispatch: (a: Action) => void }) {
  return (
    <div className="sl">
      <label htmlFor={p.id}>
        <span>{p.label}</span>
        <b>{fmt(p.value)} {p.unit}</b>
      </label>
      <input id={p.id} type="range" min={p.min} max={p.max} step={p.step} value={p.value} onPointerDown={() => p.dispatch({ type: 'mark' })} onKeyDown={() => p.dispatch({ type: 'mark' })} onChange={(e) => p.onChange(+e.target.value)} />
    </div>
  )
}

function Status({ r, s, dispatch }: { r: Result | null; s: State; dispatch: (a: Action) => void }) {
  if (!r)
    return (
      <div className="panel" aria-live="polite">
        <p className="empty">Hover a bearing in the tray to insert it into the housing. It stays in place until you try another one.</p>
      </div>
    )
  const inCompare = s.compare.includes(r.id)
  return (
    <div className="panel stack" aria-live="polite">
      <div className="st-top">
        <div>
          <div className="st-type">{TYPES[r.type].name}</div>
          <div className="st-name">{r.id}</div>
        </div>
        <div className="row">
          <button className="btn" aria-pressed={inCompare} disabled={!inCompare && s.compare.length >= MAX_COMPARE} onClick={() => dispatch({ type: 'toggleCompare', id: r.id })}>
            <Icon name={inCompare ? 'check' : 'compare'} /> {inCompare ? 'In comparison' : 'Add to compare'}
          </button>
          <a className="btn dark" href={`https://www.google.com/search?q=${encodeURIComponent(`${r.id} bearing ${r.d}x${r.D}x${r.B}`)}`} target="_blank" rel="noopener noreferrer">
            Find suppliers <Icon name="external" size={16} />
          </a>
          <button className="btn" onClick={() => dispatch({ type: 'show', id: null })}>Remove from view</button>
        </div>
      </div>
      <div className="specs">
        <div><span>Bore</span><b>{r.d} mm</b></div>
        <div><span>Outer diameter</span><b>{fmt(r.D)} mm</b></div>
        <div><span>Width</span><b>{fmt(r.B)} mm</b></div>
        <div><span>Dynamic load rating</span><b>{fmt(r.C)} kN</b></div>
      </div>
      {r.fit ? (
        <div className="okbox"><Icon name="check" /><span>Fits, with {fmt(-r.overD)} mm spare on the bore and {fmt(-r.overB)} mm spare on width.</span></div>
      ) : (
        <div className="badbox">
          <b>{r.fixable ? 'Interferes with the housing (shown in red)' : 'Fits the space, but not your load requirements'}</b>
          {r.long.map((t) => <span key={t}>{t}</span>)}
          {r.fixable ? (
            <div><button className="btn fix" onClick={() => dispatch({ type: 'autofit', id: r.id })}>Auto-adjust housing to fit</button></div>
          ) : (
            <span>Resizing the housing will not fix this. Lower the minimum load rating or remove the axial load on the Setup screen.</span>
          )}
        </div>
      )}
    </div>
  )
}

function MoreSpace({ s, dispatch, fitCount }: { s: State; dispatch: (a: Action) => void; fitCount: number }) {
  const u = useMemo(() => upgrades(s), [s])
  const curve = useMemo(() => fitCurve(s), [s])
  const max = Math.max(1, ...curve.map((c) => c.count))
  const rg = ranges(s.shaft)
  return (
    <div className="panel">
      <h2 className="h2">What more space buys you</h2>
      <p className="sub">Best load rating that fits now: {u.bestNow ? `${fmt(u.bestNow.C)} kN (${u.bestNow.id})` : 'none'}.</p>
      <div className="ups">
        <div className="up">
          <span className="k">Grow the bore</span>
          {u.bore ? (
            <>
              <span className="v">{fmt(u.bore.delta)} mm more, to {fmt(u.bore.to)} mm</span>
              <span>Unlocks {u.bore.unlocks.join(', ')}</span>
              <span className="k">Best load rating goes from {fmt(u.bore.bestBefore)} to {fmt(u.bore.bestAfter)} kN</span>
              <button className="btn" onClick={() => dispatch({ type: 'housing', bore: Math.ceil(u.bore!.to), width: s.width })}>Try a {Math.ceil(u.bore.to)} mm bore</button>
            </>
          ) : (
            <span>No larger bearing in the catalog fits this axial space. Try widening it.</span>
          )}
        </div>
        <div className="up">
          <span className="k">Grow the axial space</span>
          {u.width ? (
            <>
              <span className="v">{fmt(u.width.delta)} mm more, to {fmt(u.width.to)} mm</span>
              <span>Unlocks {u.width.unlocks.join(', ')}</span>
              <span className="k">Best load rating goes from {fmt(u.width.bestBefore)} to {fmt(u.width.bestAfter)} kN</span>
              <button className="btn" onClick={() => dispatch({ type: 'housing', bore: s.bore, width: u.width!.to })}>Try {fmt(u.width.to)} mm of axial space</button>
            </>
          ) : (
            <span>No wider bearing in the catalog fits this bore. Try growing the bore.</span>
          )}
        </div>
      </div>
      <div className="strip" role="img" aria-label={`Bearings that fit at each bore size from ${rg.boreMin} to ${rg.boreMax} mm. ${fitCount} fit at the current ${fmt(s.bore)} mm bore.`}>
        {curve.map((c) => (
          <i key={c.bore} className={c.bore <= s.bore ? 'in' : ''} style={{ height: `${Math.max(1, (c.count / max) * 100)}%` }} title={`${c.bore} mm bore: ${c.count} fit`} />
        ))}
      </div>
      <div className="axis">
        <span>{rg.boreMin} mm bore</span>
        <span>{fitCount} fit at {fmt(s.bore)} mm (dark bars are within your bore)</span>
        <span>{rg.boreMax} mm bore</span>
      </div>
    </div>
  )
}

function Card({ r, s, dispatch, isNew }: { r: Result; s: State; dispatch: (a: Action) => void; isNew: boolean }) {
  const on = s.shown === r.id
  const inCmp = s.compare.includes(r.id)
  const show = () => dispatch({ type: 'show', id: r.id })
  // Hover intent: only insert after the pointer rests briefly, so sweeping across the tray doesn't swap the bearing.
  const timer = useRef<number | undefined>(undefined)
  const enter = () => {
    clearTimeout(timer.current)
    timer.current = window.setTimeout(show, 140)
  }
  const leave = () => clearTimeout(timer.current)
  useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <div className={`card${on ? ' on' : ''}`}>
      <button className="main" aria-pressed={on} onMouseEnter={enter} onMouseLeave={leave} onFocus={show} onClick={show}>
        <span className="id">{r.id}{isNew && <span className="new">New</span>}</span>
        <span className="ld">{fmt(r.C)} kN</span>
        {r.fit ? <span className="dim">{fmt(r.D)} mm outer diameter, {fmt(r.B)} mm wide</span> : <span className="why">{r.short.join('. ')}</span>}
      </button>
      <button className="cmp" aria-pressed={inCmp} aria-label={inCmp ? `Remove ${r.id} from comparison` : `Add ${r.id} to comparison`} title={inCmp ? 'Remove from comparison' : 'Add to comparison'} disabled={!inCmp && s.compare.length >= MAX_COMPARE} onClick={() => dispatch({ type: 'toggleCompare', id: r.id })}>
        <Icon name={inCmp ? 'check' : 'plus'} />
      </button>
    </div>
  )
}

function Tray({ rows, s, dispatch }: { rows: Result[]; s: State; dispatch: (a: Action) => void }) {
  const fits = rows.filter((r) => r.fit)
  const near = rows.filter((r) => r.near).sort((a, b) => Math.max(a.overD, 0) + Math.max(a.overB, 0) - (Math.max(b.overD, 0) + Math.max(b.overB, 0)))
  const far = rows.filter((r) => !r.fit && !r.near).length
  const isNew = (r: Result) => !!(r.fit && s.baseline && !s.baseline.includes(r.id))
  return (
    <aside className="panel tray" aria-label="Bearing tray">
      <div>
        <h2 className="h2">{fits.length} {fits.length === 1 ? 'bearing fits' : 'bearings fit'}</h2>
        <p className="sub">For a {s.shaft} mm shaft, grouped by type. Hover one to try it in the housing. Use the plus button to compare.</p>
      </div>
      {!fits.length && <p className="empty">Nothing fits yet. Grow the housing bore or the axial space, or lower the load requirement.</p>}
      {TYPE_ORDER.map((k) => {
        const items = fits.filter((r) => r.type === k).sort((a, b) => a.D - b.D || a.B - b.B)
        if (!items.length) return null
        return (
          <div className="grp" key={k}>
            <h3>{TYPES[k].name} <span>{items.length}</span></h3>
            <p>{TYPES[k].blurb}</p>
            <div className="list">{items.map((r) => <Card key={r.id} r={r} s={s} dispatch={dispatch} isNew={isNew(r)} />)}</div>
          </div>
        )
      })}
      <div className="panel near">
        <h3 style={{ fontSize: 16, fontWeight: 700 }}>{near.length} near {near.length === 1 ? 'miss' : 'misses'}</h3>
        <p className="sub" style={{ marginBottom: 10 }}>Blocked by size or by your load needs. Hover to see where each hits the housing.</p>
        <div className="list">
          {near.map((r) => (
            <div className="nm" key={r.id}>
              <Card r={r} s={s} dispatch={dispatch} isNew={false} />
              {r.fixable && <button className="btn small fx" onClick={() => dispatch({ type: 'autofit', id: r.id })}>Resize housing to fit</button>}
            </div>
          ))}
        </div>
        {far > 0 && <p className="note" style={{ marginTop: 10 }}>{far} more are too far out of range to show.</p>}
      </div>
      <p className="note">Dimensions follow ISO series. Load ratings are approximate catalog values, so confirm with the supplier before ordering.</p>
    </aside>
  )
}

// Setup screen: shaft size, housing envelope and loads, with a live preview of what fits.
// AI-assisted (Claude); see ATTRIBUTION.md.
import { useMemo } from 'react'
import { SHAFT_SIZES, TYPES, TYPE_ORDER } from '../legacy/adapter'
import { evaluateAll, fmt, forShaft, ranges } from '../legacy/adapter'
import type { Action, State } from '../state'
import { Icon } from '../components/Icon'

export function Setup({ s, dispatch }: { s: State; dispatch: (a: Action) => void }) {
  const rows = useMemo(() => evaluateAll(s), [s])
  const fits = rows.filter((r) => r.fit)
  const rg = ranges(s.shaft)
  const total = forShaft(s.shaft).length
  const max = Math.max(1, ...TYPE_ORDER.map((k) => rows.filter((r) => r.type === k).length))
  const num = (key: 'bore' | 'width' | 'minC', v: string) => {
    const n = parseFloat(v)
    if (Number.isFinite(n)) dispatch({ type: 'set', patch: { [key]: n } })
  }

  return (
    <div className="setup">
      <section className="panel stack" aria-labelledby="setup-title">
        <div>
          <h2 className="hero" id="setup-title">Describe the joint</h2>
          <p className="lede">Start from the shaft you already have and the space your design leaves for a bearing. You can change any of this later while you explore.</p>
        </div>

        <div className="field" role="group" aria-labelledby="shaft-lab">
          <span className="lab" id="shaft-lab">Shaft diameter</span>
          <span className="hint">Bearing bores come in standard sizes. Pick the one that matches your shaft.</span>
          <div className="chips">
            {SHAFT_SIZES.map((d) => (
              <button key={d} className="chip" aria-pressed={s.shaft === d} onClick={() => dispatch({ type: 'shaft', shaft: d })}>
                {d} mm
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <span className="lab">Space in the housing</span>
          <span className="hint">The bore is the hole the bearing presses into. Axial space is how much room there is along the shaft.</span>
          <div className="row" style={{ gap: 20 }}>
            <label className="num">
              Housing bore
              <input type="number" min={rg.boreMin} max={rg.boreMax} step={1} value={s.bore} onChange={(e) => num('bore', e.target.value)} /> mm
            </label>
            <label className="num">
              Axial space
              <input type="number" min={rg.widthMin} max={rg.widthMax} step={0.25} value={s.width} onChange={(e) => num('width', e.target.value)} /> mm
            </label>
          </div>
          <span className="note">For a {s.shaft} mm shaft: bore {rg.boreMin} to {rg.boreMax} mm, axial space {rg.widthMin} to {rg.widthMax} mm.</span>
        </div>

        <div className="field">
          <span className="lab">Loads</span>
          <span className="hint">These filter the list. A bearing whose dynamic load rating is below your minimum is set aside.</span>
          <label className="num">
            Minimum dynamic load rating
            <input type="number" min={0} max={80} step={1} value={s.minC} onChange={(e) => num('minC', e.target.value)} /> kN
          </label>
          <div className="chips" role="group" aria-label="Axial load">
            <button className="chip" aria-pressed={!s.axial} onClick={() => dispatch({ type: 'set', patch: { axial: false } })}>Radial load only</button>
            <button className="chip" aria-pressed={s.axial} onClick={() => dispatch({ type: 'set', patch: { axial: true } })}>Radial and axial load</button>
          </div>
          <span className="note">Axial load rules out cylindrical and needle roller bearings, which cannot carry thrust.</span>
        </div>
      </section>

      <section className="panel preview" aria-live="polite" aria-label="What fits">
        <span className="note">With these settings</span>
        <div>
          <div className="big">{fits.length}</div>
          <div>of {total} bearings for a {s.shaft} mm shaft fit</div>
        </div>
        <div className="bars">
          {TYPE_ORDER.map((k) => {
            const all = rows.filter((r) => r.type === k).length
            const n = fits.filter((r) => r.type === k).length
            if (!all) return null
            return (
              <div className="r" key={k}>
                <span>{TYPES[k].name}</span>
                <span className="t"><i style={{ width: `${(n / max) * 100}%` }} /></span>
                <span className="n">{n}</span>
              </div>
            )
          })}
        </div>
        <p className="note">Strongest that fits: {fits.length ? `${[...fits].sort((a, b) => b.C - a.C)[0].id}, ${fmt([...fits].sort((a, b) => b.C - a.C)[0].C)} kN` : 'none yet'}.</p>
        <a className="btn dark" href="#explore">Explore bearings in 3D <Icon name="arrow" /></a>
      </section>
    </div>
  )
}

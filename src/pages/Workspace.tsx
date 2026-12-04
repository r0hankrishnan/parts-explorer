// S1 Workspace: top bar, toolbar, drawing (2D/3D), weights + chart, tray. Screen list S1.
import { useMemo } from 'react'
import { NumberField } from '../components/NumberField'
import { MaterialSelect } from '../components/Select'
import { Segmented } from '../components/Segmented'
import { Drawing2D } from '../drawing2d/Drawing2D'
import { bearingById, materialByName } from '../lib/catalog'
import { listFor } from '../lib/fit'
import { WIDTH_MAX, WIDTH_MIN } from '../lib/housing'
import { type Action, type State } from '../state/store'

export const SHAFT_MIN = 1
export const SHAFT_MAX = 78

export function Workspace({ s, dispatch }: { s: State; dispatch: (a: Action) => void }) {
  const tried = bearingById(s.tried) ?? null
  const list = useMemo(() => listFor(s), [s])
  return (
    <>
      <div className="toolbar" role="toolbar" aria-label="Joint size and materials">
        <NumberField label="Shaft" testid="field-shaft" value={s.shaft} unit="mm" min={SHAFT_MIN} max={SHAFT_MAX} step={1} decimals={1} ruler onCommit={(v) => v !== null && dispatch({ type: 'shaft', shaft: v })} />
        <NumberField label="Width" testid="field-width" value={s.width} unit="mm" min={WIDTH_MIN} max={WIDTH_MAX} step={1} decimals={0} ruler onCommit={(v) => { if (v !== null) { dispatch({ type: 'changeStart' }); dispatch({ type: 'width', width: v }) } }} />
        <MaterialSelect label="Shaft material" testid="select-shaft-mat" value={s.shaftMat} onChange={(name) => dispatch({ type: 'material', part: 'shaft', name })} />
        <MaterialSelect label="Housing material" testid="select-housing-mat" value={s.housingMat} onChange={(name) => dispatch({ type: 'material', part: 'housing', name })} />
        <Segmented label="Drawing" value={s.view} onChange={(view) => dispatch({ type: 'view', view })} options={[{ value: '2d', label: '2D', testid: 'view-2d' }, { value: '3d', label: '3D', testid: 'view-3d' }]} />
      </div>
      <div className="workspace">
        <div className="left-col">
          <section className="panel drawing-panel" aria-label="Drawing">
            <div className="drawing-area">
              <Drawing2D
                shaft={s.shaft}
                bore={s.bore}
                width={s.width}
                shaftColor={materialByName(s.shaftMat).color}
                housingColor={materialByName(s.housingMat).color}
                tried={tried}
                showReadout={s.hint}
                onBore={(bore) => dispatch({ type: 'bore', bore })}
                onWidth={(width) => dispatch({ type: 'width', width })}
                onChangeStart={() => dispatch({ type: 'changeStart' })}
                onDragEnd={() => dispatch({ type: 'dragEnd' })}
              />
            </div>
          </section>
        </div>
        <aside className="panel" aria-label="Bearings">
          <h2 className="t-heading">Bearings</h2>
          <p className="t-num-sm muted" data-testid="tray-count">{list.fits.length} fit · {list.near.length} near misses</p>
          <ul>
            {list.fits.map((r) => <li key={r.bearing.id}>{r.bearing.id}</li>)}
            {list.near.map((r) => <li key={r.bearing.id} className="muted">{r.bearing.id}: {r.reasons.join(' · ')}</li>)}
          </ul>
        </aside>
      </div>
    </>
  )
}

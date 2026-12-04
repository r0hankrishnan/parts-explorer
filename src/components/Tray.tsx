// Tray (style guide §8.7): heading + live count; Fits grouped by type; Near misses closest first; empty states (§10).
import { useEffect, useState, type PointerEvent as RPointerEvent } from 'react'
import { type List } from '../lib/fit'
import { type ShaftStatus } from '../lib/shaft'
import { type Change } from '../lib/fit'
import { article, changeLabel, countText, mountingNotes } from '../content/copy'
import { type Material } from '../lib/catalog'
import { BearingCard } from './BearingCard'
import { Button } from './Button'
import { Help } from './Help'

interface Props {
  list: List
  shaft: number
  status: ShaftStatus
  tried: string | null
  newIds: string[]
  load: number | null
  /** Shaft and housing materials: they change each card's mounting notes (D18). */
  shaftMat: Material
  housingMat: Material
  compare: string[]
  compareFull: boolean
  dragging: string | null
  smallest: Change | null
  onTry: (id: string) => void
  onCompare: (id: string) => void
  onDragStart: (id: string, e: RPointerEvent<HTMLElement>) => void
  wasDrag: () => boolean
  onPreview: (id: string | null) => void
  onUseShaft: (n: number) => void
  onApplyChange: (c: Change) => void
}


export function Tray(p: Props) {
  const text = countText(p.list.fits.length, p.list.near.length)
  // Screen readers hear the count at most every 500 ms while dragging (aria-live polite, debounced).
  const [spoken, setSpoken] = useState(text)
  useEffect(() => {
    const t = window.setTimeout(() => setSpoken(text), 500)
    return () => window.clearTimeout(t)
  }, [text])

  const card = (r: List['fits'][number]) => (
    <BearingCard
      key={r.bearing.id}
      bearing={r.bearing}
      fits={r.fits}
      reasons={r.reasons}
      tried={p.tried === r.bearing.id}
      isNew={p.newIds.includes(r.bearing.id)}
      load={p.load}
      notes={mountingNotes(r.bearing, p.shaftMat, p.housingMat)}
      inCompare={p.compare.includes(r.bearing.id)}
      compareFull={p.compareFull}
      dragging={p.dragging === r.bearing.id}
      onTry={() => p.onTry(r.bearing.id)}
      onCompare={() => p.onCompare(r.bearing.id)}
      onDragStart={(e) => p.onDragStart(r.bearing.id, e)}
      wasDrag={p.wasDrag}
      onPreview={(on) => p.onPreview(on ? r.bearing.id : null)}
    />
  )
  const byType = (t: string) => p.list.fits.filter((r) => r.bearing.type === t)
  const standard = p.status.kind === 'standard'

  return (
    <aside className="panel tray" aria-label="Bearings" id="tray" tabIndex={-1}>
      <div className="tray-head">
        <h2 className="t-heading panel-title">
          Bearings
          <Help term="Load rating" />
        </h2>
        {standard && (
          <p className="t-num-sm muted" data-testid="tray-count" aria-hidden="true">
            {text}
          </p>
        )}
        <span className="sr-only" aria-live="polite">
          {standard ? spoken : ''}
        </span>
      </div>
      {p.status.kind === 'nonStandard' && (
        <div className="tray-empty">
          <p className="t-body">
            No bearing has {article(p.shaft)} {p.shaft} mm bore.
            <Help text="Bearing bores come in set sizes. Step the shaft down where the bearing sits." />
          </p>
          <div className="chips">
            {p.status.suggestions.map((n) => (
              <Button key={n} variant="secondary" size="sm" testid={`use-shaft-${n}`} onClick={() => p.onUseShaft(n)}>
                Use {n} mm
              </Button>
            ))}
          </div>
        </div>
      )}
      {p.status.kind === 'outOfRange' && (
        <div className="tray-empty">
          <p className="t-body">We cover 10 to 30 mm shafts.</p>
          <div className="chips">
            {p.status.suggestions.map((n) => (
              <Button key={n} variant="secondary" size="sm" testid={`use-shaft-${n}`} onClick={() => p.onUseShaft(n)}>
                Use {n} mm
              </Button>
            ))}
          </div>
        </div>
      )}
      {standard && (
        <>
          <section className="tray-group" data-testid="group-fits" aria-label="Fits">
            <h3 className="t-sub">
              Fits <span className="group-count">{p.list.fits.length}</span>
            </h3>
            {p.list.fits.length === 0 && (
              <div className="tray-empty">
                <p className="t-body">Nothing fits yet.</p>
                {p.smallest && (
                  <div className="chips">
                    <Button variant="secondary" size="sm" testid="smallest-change" onClick={() => p.onApplyChange(p.smallest!)}>
                      {changeLabel(p.smallest)}
                    </Button>
                  </div>
                )}
              </div>
            )}
            {(['Deep groove ball', 'Angular contact ball'] as const).map((t) =>
              byType(t).length ? (
                <div key={t} className="tray-sub">
                  <h4 className="t-small-m muted">{t === 'Deep groove ball' ? 'Deep groove' : 'Angular contact'}</h4>
                  {byType(t).map(card)}
                </div>
              ) : null,
            )}
          </section>
          <section className="tray-group" data-testid="group-near" aria-label="Near misses">
            <h3 className="t-sub">
              Near misses <span className="group-count">{p.list.near.length}</span>
            </h3>
            {p.list.near.map(card)}
          </section>
        </>
      )}
      <p className="tray-foot t-caption muted" data-testid="disclaimer">
        Size check only. Confirm load, speed and fits in the NSK catalog.
      </p>
    </aside>
  )
}

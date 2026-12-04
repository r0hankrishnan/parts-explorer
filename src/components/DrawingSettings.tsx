// Drawing settings (D9, style guide §16): replaces the tray column while open; drawings stay visible and update live.
// Shows only the settings for the view on screen; its 2D/3D toggle is the same setting as the toolbar's.
import { useEffect, useRef } from 'react'
import { useDisplay } from '../state/displayContext'
import { defaults, DISPLAY, type Display, type DisplayKey } from '../styles/display'
import { Close } from '../ui/icons'
import { Button } from './Button'
import { Segmented } from './Segmented'
import { Tooltip } from './Tooltip'

type Row = { key: DisplayKey; label: string; unit?: string; options?: Record<string, string> }

const D2: Row[] = [
  { key: 'outlinePx', label: 'Outline weight', unit: 'px' },
  { key: 'hatchPx', label: 'Hatch weight', unit: 'px' },
  { key: 'hatchSpacingMm', label: 'Hatch spacing', unit: 'mm' },
  { key: 'sectionHatchDeg', label: 'Section hatch angle', options: { '30': '30°', '45': '45°', '60': '60°' } },
  { key: 'conflictHatch', label: 'Conflict hatch', options: { '-45': '−45°', '0': 'Horizontal', cross: 'Cross' } },
  { key: 'handlePx', label: 'Handle size', unit: 'px' },
  { key: 'showBalls', label: 'Show balls', options: { yes: 'Yes', no: 'No' } },
  { key: 'lowerHalf', label: 'Lower half', options: { exterior: 'Outside view', section: 'Mirrored section' } },
  { key: 'dimensions', label: 'Dimension lines', options: { show: 'Show', hide: 'Hide' } },
]
const D3: Row[] = [
  { key: 'cutaway', label: '3D cutaway', options: { quarter: 'Quarter', half: 'Half', none: 'None' } },
  { key: 'closeCutawayEndViews', label: 'Close cutaway in end views', options: { yes: 'Yes', no: 'No' } },
  { key: 'bearingColor', label: 'Bearing rings', options: { steel: 'Steel', tint: 'Steel with status tint', status: 'Status color' } },
  { key: 'metalness', label: 'Metalness' },
  { key: 'roughness', label: 'Roughness' },
  { key: 'axisWidget', label: 'Axis widget', options: { mono: 'Gray + labels', rgb: 'CAD red, green, blue' } },
  { key: 'cameraMs', label: 'Camera move', unit: 'ms' },
]

export interface SampleChoice {
  fitId: string | null
  nearId: string | null
  kind: 'fit' | 'near'
  onKind: (k: 'fit' | 'near') => void
}

export function DrawingSettings({ onClose, view, onView, sample }: { onClose: () => void; view: '2d' | '3d'; onView: (v: '2d' | '3d') => void; sample: SampleChoice | null }) {
  const { display, setDisplay } = useDisplay()
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    closeRef.current?.focus()
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])

  const set = (k: DisplayKey, v: string | number) => setDisplay({ ...display, [k]: v } as Display)

  const row = (r: Row) => {
    const spec = DISPLAY[r.key]
    const id = `ds-${r.key}`
    return (
      <div className="ds-row" key={r.key}>
        <label htmlFor={id} className="t-small">
          {r.label}
        </label>
        {spec.kind === 'range' ? (
          <>
            <input id={id} data-testid={id} type="range" min={spec.min} max={spec.max} step={spec.step} value={Number(display[r.key])} onChange={(e) => set(r.key, Number(e.target.value))} />
            <output htmlFor={id} className="t-num-sm muted">
              {String(display[r.key])}
              {r.unit ? ` ${r.unit}` : ''}
            </output>
          </>
        ) : (
          <>
            <select id={id} data-testid={id} className="ds-select" value={String(display[r.key])} onChange={(e) => set(r.key, e.target.value)}>
              {(spec.options as readonly string[]).map((o) => (
                <option key={o} value={o}>
                  {r.options?.[o] ?? o}
                </option>
              ))}
            </select>
          </>
        )}
      </div>
    )
  }

  return (
    <aside className="panel tray settings" aria-label="Drawing settings" data-testid="drawing-settings">
      <div className="tray-head">
        <h2 className="t-heading">Drawing settings</h2>
        <Tooltip text="Close" placement="bottom">
          <button ref={closeRef} type="button" className="btn btn-ghost btn-icon btn-sm" aria-label="Close drawing settings" data-testid="settings-close" onClick={onClose}>
            <Close size={16} aria-hidden="true" />
          </button>
        </Tooltip>
      </div>
      <div className="ds-view">
        <Segmented
          full
          label="Settings for"
          value={view}
          onChange={onView}
          options={[
            { value: '2d', label: '2D drawing', testid: 'ds-view-2d' },
            { value: '3d', label: '3D view', testid: 'ds-view-3d' },
          ]}
        />
      </div>
      {sample && (sample.fitId || sample.nearId) && (
        <div className="ds-sample">
          <div className="ds-sample-head">
            <span className="t-small">Sample bearing</span>
            <span className="t-num-sm muted" data-testid="ds-sample-id">
              {sample.kind === 'near' ? sample.nearId ?? sample.fitId : sample.fitId ?? sample.nearId}
            </span>
          </div>
          <Segmented
            label="Sample bearing"
            full
            value={sample.kind}
            onChange={sample.onKind}
            options={[
              ...(sample.fitId ? [{ value: 'fit' as const, label: 'Fits', testid: 'ds-sample-fit' }] : []),
              ...(sample.nearId ? [{ value: 'near' as const, label: "Doesn't fit", testid: 'ds-sample-near' }] : []),
            ]}
          />
        </div>
      )}
      <section className="ds-group" aria-label={view === '2d' ? '2D drawing settings' : '3D view settings'}>
        {(view === '2d' ? D2 : D3).map(row)}
      </section>
      <div className="ds-foot">
        <Button variant="ghost" testid="settings-reset" onClick={() => setDisplay(defaults())}>
          Reset to defaults
        </Button>
        <span className="t-caption muted">Saved on this computer</span>
      </div>
    </aside>
  )
}

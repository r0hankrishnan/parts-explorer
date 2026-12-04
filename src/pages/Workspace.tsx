// S1 Workspace: toolbar, drawing (2D/3D), weights + chart, tray. Screen list S1.
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { CameraPresets } from '../components/CameraPresets'
import { DrawingSettings } from '../components/DrawingSettings'
import { Banner } from '../components/Banner'
import { FixPanel } from '../components/FixPanel'
import { LoadPanel } from '../components/LoadPanel'
import { strongerOptions } from '../lib/loadFix'
import { FitsChart } from '../components/FitsChart'
import { Help } from '../components/Help'
import { NumberField } from '../components/NumberField'
import { Segmented } from '../components/Segmented'
import { MaterialSelect } from '../components/Select'
import { Tray } from '../components/Tray'
import { WeightsPanel } from '../components/WeightsPanel'
import { Drawing2D } from '../drawing2d/Drawing2D'
import { useCardDrag } from '../drawing2d/useCardDrag'
import { bearingById, materialByName } from '../lib/catalog'
import { fits as fitsFn } from '../lib/fit'
import { type Scene3D } from '../three/viewer'
import { dims } from '../lib/format'
import { listFor, smallestChangeToFit, type Change } from '../lib/fit'
import { BORE_MAX, boreMin, WIDTH_MAX, WIDTH_MIN } from '../lib/housing'
import { SHAFT_MAX, SHAFT_MIN, shaftStatus } from '../lib/shaft'
import { tryBearing } from '../lib/tryBearing'
import { Draggable } from '../ui/icons'
import { MAX_COMPARE, newIds, weightsOf, type Action, type State } from '../state/store'

const PREVIEW_DELAY_MS = 150

interface Props {
  s: State
  dispatch: (a: Action) => void
  settingsOpen: boolean
  onCloseSettings: () => void
}

export function Workspace({ s, dispatch, settingsOpen, onCloseSettings }: Props) {
  const tried = bearingById(s.tried) ?? null
  // D11 hover preview: hovering a card (or focusing its Try button) draws that bearing as a dashed ghost after 150 ms.
  // It replaces the drawn bearing only while hovering; Try still commits. No fix panel or weight change for a preview.
  const [previewId, setPreviewId] = useState<string | null>(null)
  const previewTimer = useRef<number>()
  const onPreview = (id: string | null) => {
    window.clearTimeout(previewTimer.current)
    if (id === null) setPreviewId(null)
    else previewTimer.current = window.setTimeout(() => setPreviewId(id), PREVIEW_DELAY_MS)
  }
  const previewB = previewId && previewId !== s.tried ? (bearingById(previewId) ?? null) : null
  const preview = previewB && previewB.d === s.shaft ? previewB : null
  const space = { shaft: s.shaft, bore: s.bore, width: s.width }
  const list = useMemo(() => listFor({ shaft: s.shaft, bore: s.bore, width: s.width }), [s.shaft, s.bore, s.width])
  // D16: while Drawing settings is open and nothing is chosen, draw a sample bearing (one that fits, or a near
  // miss) so the bearing settings show their effect. It's display only: no weights, fix panel or announcement.
  const [sampleKind, setSampleKind] = useState<'fit' | 'near'>('fit')
  const sampleFit = list.fits[0]?.bearing ?? null
  const sampleNear = list.near[0]?.bearing ?? null
  const sample = settingsOpen && !tried ? (sampleKind === 'near' ? sampleNear ?? sampleFit : sampleFit ?? sampleNear) : null
  const shown = preview ?? tried ?? sample
  const status = shaftStatus(s.shaft)
  const shaftMat = materialByName(s.shaftMat)
  const housingMat = materialByName(s.housingMat)
  const weights = weightsOf(s)
  const result = tried ? tryBearing({ ...space, shaftDensity: shaftMat.density, housingDensity: housingMat.density }, tried) : null
  const fresh = newIds(s)
  const [no3d, setNo3d] = useState(false)
  // The camera left its preset (orbit, pan or zoom): no preset is shown as selected until one is clicked.
  const [camFree, setCamFree] = useState(false)
  const [camKey, setCamKey] = useState(0)
  useEffect(() => setCamFree(false), [s.view])
  const scene = useMemo<Scene3D>(
    () => ({
      shaft: s.shaft, bore: s.bore, width: s.width, shaftMat, housingMat, steel: materialByName('Stainless steel 304'),
      tried: shown, fits: shown ? fitsFn(shown, { shaft: s.shaft, bore: s.bore, width: s.width }) : true,
    }),
    [s.shaft, s.bore, s.width, shaftMat, housingMat, shown],
  )

  // Fix panel can be dismissed; it comes back when the drawing or the tried bearing changes.
  const fixKey = `${s.tried}|${s.bore}|${s.width}`
  const [dismissed, setDismissed] = useState<string | null>(null)

  const dropRef = useRef<HTMLDivElement>(null)
  const cardDrag = useCardDrag(dropRef, (id) => dispatch({ type: 'try', id }))
  const ghost = cardDrag.drag ? bearingById(cardDrag.drag.id) : null

  const applyChange = (c: Change) => {
    dispatch({ type: 'changeStart' })
    if (c.bore !== undefined) dispatch({ type: 'bore', bore: c.bore })
    if (c.width !== undefined) dispatch({ type: 'width', width: c.width })
  }

  return (
    <>
      <div className="toolbar" role="toolbar" aria-label="Joint size and materials">
        <NumberField label="Shaft" testid="field-shaft" value={s.shaft} unit="mm" min={SHAFT_MIN} max={SHAFT_MAX} step={1} decimals={1} ruler onCommit={(v) => v !== null && dispatch({ type: 'shaft', shaft: v })} />
        <NumberField
          label="Housing bore Ø"
          testid="field-bore"
          value={s.bore}
          unit="mm"
          min={Math.ceil(boreMin(s.shaft))}
          max={BORE_MAX}
          step={1}
          decimals={0}
          ruler
          onCommit={(v) => v !== null && applyChange({ bore: v })}
        />
        <NumberField
          label="Width"
          testid="field-width"
          value={s.width}
          unit="mm"
          min={WIDTH_MIN}
          max={WIDTH_MAX}
          step={1}
          decimals={0}
          ruler
          help={<Help term="Width" placement="bottom" />}
          onCommit={(v) => v !== null && applyChange({ width: v })}
        />
        <MaterialSelect label="Shaft material" testid="select-shaft-mat" part="shaft" value={s.shaftMat} onChange={(name) => dispatch({ type: 'material', part: 'shaft', name })} />
        <MaterialSelect label="Housing material" testid="select-housing-mat" part="housing" value={s.housingMat} onChange={(name) => dispatch({ type: 'material', part: 'housing', name })} />
        <NumberField
          label="Load"
          testid="field-load"
          value={s.load}
          unit="kN"
          min={0.1}
          max={1000}
          step={0.1}
          decimals={1}
          optional
          placeholder="Optional"
          help={<Help term="Load" placement="bottom" />}
          onCommit={(v) => dispatch({ type: 'load', load: v })}
        />
        <Segmented label="Drawing" value={s.view} onChange={(view) => dispatch({ type: 'view', view })} options={[{ value: '2d', label: '2D', testid: 'view-2d' }, { value: '3d', label: '3D', testid: 'view-3d' }]} />
        {s.view === '3d' && (
          <CameraPresets
            value={camFree ? null : s.cam}
            onChange={(cam) => {
              dispatch({ type: 'cam', cam })
              setCamFree(false)
              setCamKey((k) => k + 1)
            }}
          />
        )}
      </div>
      {no3d && (
        <Banner kind="warning" testid="banner-no3d" onClose={() => setNo3d(false)}>
          3D isn't available in this browser. The 2D drawing has everything.
        </Banner>
      )}
      <h1 className="sr-only">Bearing fit workspace</h1>
      <div className="workspace">
        <section className="panel drawing-panel area-draw" aria-labelledby="drawing-h">
          <h2 className="sr-only" id="drawing-h">
            Drawing
          </h2>
          {s.hint && (
            <div className="hint t-small" data-testid="hint">
              <span><b>1</b>Set shaft</span>
              <span><b>2</b>Drag the housing wall</span>
              <span><b>3</b>Click a bearing to try it</span>
            </div>
          )}
          <div className="drawing-area" ref={dropRef}>
            <div className="drawing-terms t-caption muted">
              Bore <Help term="Bore" /> Outside diameter <Help term="Outside diameter" /> Press fit <Help term="Press fit" />
            </div>
            {s.view === '2d' ? (
              <Drawing2D
                shaft={s.shaft}
                bore={s.bore}
                width={s.width}
                shaftColor={shaftMat.color}
                housingColor={housingMat.color}
                tried={shown}
                ghost={!!preview}
                sample={!preview && !tried && !!sample}
                showReadout={s.hint}
                dropActive={!!cardDrag.drag?.over}
                onBore={(bore) => dispatch({ type: 'bore', bore })}
                onWidth={(width) => dispatch({ type: 'width', width })}
                onChangeStart={() => dispatch({ type: 'changeStart' })}
                onDragEnd={() => dispatch({ type: 'dragEnd' })}
              />
            ) : (
              <div className={`drawing3d${cardDrag.drag?.over ? ' is-drop' : ''}`}>
                {cardDrag.drag?.over && <div className="drop-3d" data-testid="drop-target" />}
                <Suspense fallback={<div className="skeleton t-body muted" data-testid="loading-3d">Loading 3D view</div>}>
                  <Viewer3D
                    scene={scene}
                    cam={s.cam}
                    camKey={camKey}
                    onUserMove={() => setCamFree(true)}
                    onUnavailable={() => {
                      setNo3d(true)
                      dispatch({ type: 'view', view: '2d' })
                    }}
                  />
                </Suspense>
                {/* A standing hint, not a status: plain text, no icon (an ⓘ suggests a tooltip that isn't there). */}
                <p className="view3d-note t-small" data-testid="view3d-note">
                  Drag the housing wall in 2D
                </p>
              </div>
            )}
          </div>
          {result?.fix && !preview && dismissed !== fixKey && (
            <FixPanel
              t={result}
              onApply={() => {
                dispatch({ type: 'applyFix' })
                setDismissed(null)
              }}
              onClose={() => setDismissed(fixKey)}
            />
          )}
          {tried && s.load !== null && tried.Cr < s.load && !preview && dismissed !== `load|${fixKey}|${s.load}` && (
            <LoadPanel
              bearing={tried}
              load={s.load}
              shaft={s.shaft}
              bore={s.bore}
              width={s.width}
              options={strongerOptions(space, s.load)}
              onUse={(o) => {
                applyChange({ bore: o.bore, width: o.width })
                dispatch({ type: 'try', id: o.bearing.id })
              }}
              onClose={() => setDismissed(`load|${fixKey}|${s.load}`)}
            />
          )}
          {/* Always in the page so screen readers announce each change (an inserted live region often isn't read). */}
          <p className="sr-only" aria-live="polite" data-testid="announce">
            {result
              ? `${result.bearing.id} ${result.fits ? 'fits' : `doesn't fit: ${result.reasons.join(', ')}`}${s.load !== null && result.bearing.Cr < s.load ? `. Rated ${result.bearing.Cr} kN, below your ${s.load} kN load` : ''}`
              : ''}
          </p>
        </section>
        {settingsOpen ? (
          <DrawingSettings
            onClose={onCloseSettings}
            view={s.view}
            onView={(view) => dispatch({ type: 'view', view })}
            sample={sample ? { fitId: sampleFit?.id ?? null, nearId: sampleNear?.id ?? null, kind: sampleKind, onKind: setSampleKind } : null}
          />
        ) : (
        <Tray
          list={list}
          shaft={s.shaft}
          status={status}
          tried={s.tried}
          newIds={fresh}
          load={s.load}
          shaftMat={shaftMat}
          housingMat={housingMat}
          compare={s.compare}
          compareFull={s.compare.length >= MAX_COMPARE}
          dragging={cardDrag.drag?.id ?? null}
          smallest={status.kind === 'standard' ? smallestChangeToFit(space) : null}
          onTry={(id) => dispatch({ type: 'try', id })}
          onCompare={(id) => dispatch({ type: 'compare', id })}
          onDragStart={(id, e) => {
            onPreview(null)
            cardDrag.start(id, e)
          }}
          wasDrag={cardDrag.wasDrag}
          onPreview={onPreview}
          onUseShaft={(n) => dispatch({ type: 'shaft', shaft: n })}
          onApplyChange={applyChange}
        />
        )}
        <div className="below area-below">
          <WeightsPanel w={weights} ref0={s.ref} shaft={s.shaft} hasBearing={!!tried} />
          {status.kind === 'standard' ? (
            <FitsChart shaft={s.shaft} width={s.width} bore={s.bore} onBore={(bore) => applyChange({ bore })} />
          ) : (
            <span />
          )}
        </div>
      </div>
      {ghost && cardDrag.drag && (
        <div className="drag-ghost" style={{ left: cardDrag.drag.x + 12, top: cardDrag.drag.y + 12 }} aria-hidden="true">
          <span className="drag-ghost-id t-num-md">
            <Draggable size={16} aria-hidden="true" />
            {ghost.id}
          </span>
          <span className="t-num-sm muted">{dims(ghost)}</span>
        </div>
      )}
    </>
  )
}

const Viewer3D = lazy(() => import('../three/Viewer3D'))

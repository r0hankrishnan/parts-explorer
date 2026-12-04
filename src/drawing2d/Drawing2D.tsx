// 2D half-section drawing (R4, style guide §9). SVG in millimetres; colors via var(--…); material fills from catalog data.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { type Bearing } from '../lib/catalog'
import { fitReasons, fits } from '../lib/fit'
import { BORE_MAX, boreMin, clampBore, clampWidth, outsideDiameter, outsideGrew, WIDTH_MAX, WIDTH_MIN } from '../lib/housing'
import { SHAFT_LENGTH_MM } from '../lib/weight'
import { useDisplay } from '../state/displayContext'
import { tokenPx } from '../styles/token'
import { Pill } from '../components/Pill'
import { ARROW_PX, bearingShape, boreFromMm, CENTERLINE_DASH_PX, HIDDEN_DASH_PX, overlapRects, viewBoxFor, widthFromMm } from './geometry'
import { useSvgDrag, type HandleKind } from './useSvgDrag'

export interface Drawing2DProps {
  shaft: number
  bore: number
  width: number
  shaftColor: string
  housingColor: string
  tried: Bearing | null
  /** The bearing is a hover preview (D11): drawn as a dashed ghost. */
  ghost?: boolean
  /** D16: a sample bearing drawn while Drawing settings is open and nothing is chosen. */
  sample?: boolean
  /** S1.0: show the bore readout until the first drag. */
  showReadout?: boolean
  /** A card is being dragged over the drawing (S1.14). */
  dropActive?: boolean
  onBore: (bore: number) => void
  onWidth: (width: number) => void
  /** A drag or keyboard change is starting (marks the "New" baseline). */
  onChangeStart: () => void
  onDragEnd: () => void
}

const NS = 'non-scaling-stroke'

export function Drawing2D(p: Drawing2DProps) {
  const { display: k } = useDisplay()
  const wrap = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [focused, setFocused] = useState<HandleKind | null>(null)

  useLayoutEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const { drag, handlers } = useSvgDrag(svgRef, {
    toValue: (kind, pt) =>
      kind === 'bore' ? Math.min(BORE_MAX, Math.max(boreMin(p.shaft), boreFromMm(pt.y))) : Math.min(WIDTH_MAX, Math.max(WIDTH_MIN, widthFromMm(pt.x))),
    onStart: () => p.onChangeStart(),
    onValue: (kind, v) => (kind === 'bore' ? p.onBore(v) : p.onWidth(v)),
    onEnd: () => p.onDragEnd(),
  })

  // Refit the view only when no drag is running (rule 6), so the handle never jumps under the cursor.
  const [fitTo, setFitTo] = useState({ od: outsideDiameter(p.bore), width: p.width })
  useEffect(() => {
    if (!drag) setFitTo({ od: outsideDiameter(p.bore), width: p.width })
  }, [drag, p.bore, p.width])
  const vb = useMemo(() => viewBoxFor(fitTo.od, fitTo.width, size.h ? size.w / size.h : 1.6), [fitTo, size])
  const ppm = size.w ? size.w / vb.w : 1 // px per mm
  const u = (px: number) => px / ppm

  const d = p.shaft
  const b = p.bore
  const W = p.width
  const O = outsideDiameter(b)
  const grew = outsideGrew(b)
  const t = p.tried
  const ok = t ? fits(t, { shaft: d, bore: b, width: W }) : true
  const reasons = t ? fitReasons(t, { shaft: d, bore: b, width: W }) : []

  const hs = k.hatchSpacingMm
  const conflictDeg = k.conflictHatch === '0' ? 0 : k.conflictHatch === 'cross' ? 45 : -45
  const fs = u(tokenPx('size-13', 13))
  const outline = { strokeWidth: k.outlinePx, vectorEffect: NS } as const
  const thin = { stroke: 'var(--color-line)', strokeWidth: 1, vectorEffect: NS } as const

  const label = (x: number, y: number, text: string, anchor: 'start' | 'middle', testid?: string): ReactNode => {
    const w = text.length * fs * 0.62 + u(8)
    const x0 = anchor === 'middle' ? x - w / 2 : x
    return (
      <g data-testid={testid}>
        <rect x={x0} y={y - fs * 0.8} width={w} height={fs * 1.5} rx={u(4)} fill="var(--color-bg-surface)" stroke="var(--color-border-subtle)" strokeWidth={1} vectorEffect={NS} />
        <text className="dim-text" x={x0 + u(4)} y={y + fs * 0.35} fontSize={fs}>
          {text}
        </text>
      </g>
    )
  }

  // Handles: raw (cursor) position while dragging, snapped value otherwise.
  const boreAt = drag?.kind === 'bore' ? drag.raw : b
  const widthAt = drag?.kind === 'width' ? drag.raw : W
  const keyStep = (kind: HandleKind) => (e: KeyboardEvent<SVGGElement>) => {
    const step = e.shiftKey ? 5 : 1
    let dv = 0
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') dv = step
    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') dv = -step
    else if (e.key === 'PageUp') dv = 5
    else if (e.key === 'PageDown') dv = -5
    else return
    e.preventDefault()
    p.onChangeStart()
    if (kind === 'bore') p.onBore(clampBore(b + dv, d))
    else p.onWidth(clampWidth(W + dv))
  }

  const handle = (kind: HandleKind, x: number, y: number, value: number, min: number, max: number, name: string) => {
    const active = drag?.kind === kind
    return (
      <g
        className={`handle handle-${kind}${active ? ' is-active' : ''}`}
        data-handle={kind}
        data-testid={`handle-${kind}`}
        tabIndex={0}
        role="slider"
        aria-label={name}
        aria-orientation={kind === 'bore' ? 'vertical' : 'horizontal'}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={`${name} ${value} millimetres`}
        onKeyDown={keyStep(kind)}
        onFocus={() => setFocused(kind)}
        onBlur={() => setFocused(null)}
      >
        <circle cx={x} cy={y} r={u(tokenPx('control-h-sm', 24) / 2)} fill="transparent" />
        <circle className="handle-ring" cx={x} cy={y} r={u(k.handlePx / 2 + 4)} fill="none" stroke="var(--color-primary)" strokeWidth={2} vectorEffect={NS} />
        <circle className="handle-vis" cx={x} cy={y} r={u(k.handlePx / 2)} stroke="var(--color-primary)" strokeWidth={2} vectorEffect={NS} />
      </g>
    )
  }

  const readoutKind: HandleKind | null = drag?.kind ?? focused ?? (p.showReadout ? 'bore' : null)

  return (
    <div className={`drawing2d${p.dropActive ? ' is-drop' : ''}`} ref={wrap}>
      {size.w > 0 && (
        <svg
          ref={svgRef}
          data-testid="drawing-2d"
          viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
          preserveAspectRatio="xMidYMid meet"
          role="group"
          aria-label={`Half-section drawing: shaft ${d} mm, housing bore ${b} mm, width ${W} mm, outside diameter ${O} mm${t ? `. ${p.ghost ? 'Previewing' : p.sample ? 'Sample' : 'Bearing'} ${t.id}, ${ok ? 'fits' : `doesn't fit: ${reasons.join(', ')}`}` : ''}`}
          {...handlers}
        >
          <defs>
            <pattern id="hatch-section" patternUnits="userSpaceOnUse" width={hs} height={hs} patternTransform={`rotate(${k.sectionHatchDeg})`}>
              <line x1={0} y1={0} x2={0} y2={hs} stroke="var(--color-line)" strokeWidth={u(k.hatchPx)} />
            </pattern>
            <pattern id="hatch-conflict" patternUnits="userSpaceOnUse" width={hs} height={hs} patternTransform={`rotate(${conflictDeg})`}>
              <line x1={0} y1={0} x2={0} y2={hs} stroke="var(--color-conflict)" strokeWidth={u(k.hatchPx * 1.5)} />
              {k.conflictHatch === 'cross' && <line x1={0} y1={hs / 2} x2={hs} y2={hs / 2} stroke="var(--color-conflict)" strokeWidth={u(k.hatchPx * 1.5)} />}
            </pattern>
            <marker id="arrow" viewBox="0 0 10 10" refX={10} refY={5} markerWidth={u(ARROW_PX)} markerHeight={u(ARROW_PX)} markerUnits="userSpaceOnUse" orient="auto-start-reverse">
              <path d="M0 1 L10 5 L0 9z" fill="var(--color-line)" />
            </marker>
          </defs>

          {/* Centerline: ISO 128 chain line */}
          <line x1={vb.x + 2} y1={0} x2={vb.x + vb.w - 2} y2={0} {...thin} strokeDasharray={CENTERLINE_DASH_PX.map(u).join(' ')} />

          {/* Shaft: never hatched lengthwise (drafting convention) */}
          <rect x={-SHAFT_LENGTH_MM / 2} y={-d / 2} width={SHAFT_LENGTH_MM} height={d} fill={p.shaftColor} stroke="var(--color-line-strong)" {...outline} />

          {/* Drop target (while a card is dragged) */}
          {p.dropActive && (
            <rect data-testid="drop-target" x={-W / 2} y={-b / 2} width={W} height={b} fill="var(--color-primary-light)" stroke="var(--color-primary)" strokeWidth={1.5} vectorEffect={NS} strokeDasharray={`${u(4)} ${u(3)}`} />
          )}

          {/* Housing, upper half in section */}
          <rect x={-W / 2} y={-O / 2} width={W} height={(O - b) / 2} fill={p.housingColor} stroke="var(--color-line-strong)" {...outline} />
          <rect x={-W / 2} y={-O / 2} width={W} height={(O - b) / 2} fill="url(#hatch-section)" stroke="none" />
          {/* Lower half */}
          {k.lowerHalf === 'exterior' ? (
            <>
              <rect x={-W / 2} y={0} width={W} height={O / 2} fill={p.housingColor} stroke="var(--color-line-strong)" {...outline} />
              <line x1={-W / 2} y1={b / 2} x2={W / 2} y2={b / 2} {...thin} strokeDasharray={HIDDEN_DASH_PX.map(u).join(' ')} />
              <line x1={-W / 2} y1={d / 2} x2={W / 2} y2={d / 2} {...thin} strokeDasharray={HIDDEN_DASH_PX.map(u).join(' ')} />
            </>
          ) : (
            <>
              <rect x={-W / 2} y={b / 2} width={W} height={(O - b) / 2} fill={p.housingColor} stroke="var(--color-line-strong)" {...outline} />
              <rect x={-W / 2} y={b / 2} width={W} height={(O - b) / 2} fill="url(#hatch-section)" stroke="none" />
            </>
          )}

          {t && <TriedBearing ghost={!!p.ghost} b={t} ok={ok} bore={b} width={W} lowerSection={k.lowerHalf === 'section'} showBalls={k.showBalls === 'yes'} outlinePx={k.outlinePx} u={u} />}

          {k.dimensions === 'show' && (
            <g className="dims">
              {/* Lines first, labels last: a label's white backing breaks any dimension line behind it (drafting convention). */}
              <line x1={W / 2 + u(28)} y1={-b / 2} x2={W / 2 + u(28)} y2={b / 2} {...thin} markerStart="url(#arrow)" markerEnd="url(#arrow)" />
              <line x1={W / 2 + u(16) + SHAFT_LENGTH_MM / 4} y1={-O / 2} x2={W / 2 + u(16) + SHAFT_LENGTH_MM / 4} y2={O / 2} {...thin} markerStart="url(#arrow)" markerEnd="url(#arrow)" />
              <line x1={-W / 2} y1={-O / 2 - u(18)} x2={W / 2} y2={-O / 2 - u(18)} {...thin} markerStart="url(#arrow)" markerEnd="url(#arrow)" />
              {label(W / 2 + u(34), -b / 4, `Housing bore Ø ${b} mm`, 'start')}
              {label(W / 2 + u(22) + SHAFT_LENGTH_MM / 4, O / 4, `Outside Ø ${O} mm${grew ? ' (grew)' : ''}`, 'start', 'od-label')}
              {label(0, -O / 2 - u(36), `Width ${W} mm`, 'middle')}
            </g>
          )}
          {k.dimensions !== 'show' && <g data-testid="od-label" aria-label={`Outside Ø ${O} mm${grew ? ' (grew)' : ''}`} />}

          {/* Outside Ø edge marker: the true outer edge is the housing outline above. */}
          {handle('bore', 0, -boreAt / 2, b, boreMin(d), BORE_MAX, 'Housing bore')}
          {handle('width', widthAt / 2, -(b + O) / 4, W, WIDTH_MIN, WIDTH_MAX, 'Width')}

          {readoutKind && (
            <g data-testid="readout" className="readout" pointerEvents="none">
              {readoutKind === 'bore'
                ? label(u(14), -boreAt / 2 - u(16), `Bore ${b} mm`, 'start')
                : label(widthAt / 2 + u(14), -(b + O) / 4 - u(16), `Width ${W} mm`, 'start')}
            </g>
          )}
        </svg>
      )}
      {t && !ok && (
        <div className="drawing-pill" aria-hidden="true">
          {reasons.map((r) => (
            <Pill key={r} kind="conflict">
              {r}
            </Pill>
          ))}
        </div>
      )}
    </div>
  )
}

function TriedBearing(props: { ghost: boolean; b: Bearing; ok: boolean; bore: number; width: number; lowerSection: boolean; showBalls: boolean; outlinePx: number; u: (px: number) => number }) {
  const { b, ok, bore, width, u } = props
  const sh = bearingShape(b.d, b.D)
  const stroke = ok ? 'var(--color-fit)' : 'var(--color-conflict)'
  const fill = ok ? 'var(--color-fit-light)' : 'var(--color-conflict-light)'
  const dash = props.ghost ? `${u(5)} ${u(3)}` : undefined
  const ring = { stroke, fill: props.ghost ? 'none' : fill, strokeWidth: props.outlinePx, vectorEffect: NS, strokeDasharray: dash } as const
  const sides = props.lowerSection ? [-1, 1] : [-1]
  return (
    <g data-testid={props.ghost ? 'preview-bearing' : 'tried-bearing'} data-fits={ok ? 'yes' : 'no'}>
      {sides.map((sg) => {
        const yIn = sg < 0 ? -(b.d / 2 + sh.t) : b.d / 2
        const yOut = sg < 0 ? -b.D / 2 : b.D / 2 - sh.t
        return (
          <g key={sg}>
            <rect x={-b.B / 2} y={yIn} width={b.B} height={sh.t} {...ring} />
            <rect x={-b.B / 2} y={yOut} width={b.B} height={sh.t} {...ring} />
            {props.showBalls && <circle cx={0} cy={sg * sh.pitch} r={sh.ball} fill={props.ghost ? 'none' : 'var(--color-bg-surface)'} stroke={stroke} strokeWidth={props.outlinePx} vectorEffect={NS} strokeDasharray={dash} />}
            {!ok &&
              overlapRects(b, bore, width).map((r, i) => (
                <rect key={i} className="overlap" x={r.x} y={sg < 0 ? r.y : -r.y - r.h} width={r.w} height={r.h} fill="url(#hatch-conflict)" stroke="var(--color-conflict)" strokeWidth={1} vectorEffect={NS} />
              ))}
          </g>
        )
      })}
      {!props.lowerSection && <line x1={-b.B / 2} y1={b.D / 2} x2={b.B / 2} y2={b.D / 2} stroke={stroke} strokeWidth={1} vectorEffect={NS} strokeDasharray={`${u(4)} ${u(3)}`} />}
    </g>
  )
}

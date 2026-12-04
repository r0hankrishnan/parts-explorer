// Fits vs. bore (style guide §8.10): step line of the fit count against the housing bore; click sets the bore.
import { useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { fitsVsBore } from '../lib/fit'
import { BORE_MAX, boreMin } from '../lib/housing'
import { tokenPx } from '../styles/token'
import { ChartStepper } from '../ui/icons'
import { chartSummary } from '../content/copy'

const H = 160
const PAD = { l: 28, r: 12, t: 24, b: 34 }

export function FitsChart({ shaft, width, bore, onBore }: { shaft: number; width: number; bore: number; onBore: (b: number) => void }) {
  const wrap = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(0)
  useLayoutEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const pts = useMemo(() => fitsVsBore(shaft, width), [shaft, width])
  const lo = boreMin(shaft)
  const maxY = Math.max(1, ...pts.map((p) => p.count))
  const x = (b: number) => PAD.l + ((b - lo) / (BORE_MAX - lo)) * (w - PAD.l - PAD.r)
  const y = (c: number) => H - PAD.b - (c / maxY) * (H - PAD.t - PAD.b)
  let d = ''
  pts.forEach((p, i) => {
    d += i === 0 ? `M${x(p.bore)} ${y(p.count)}` : `H${x(p.bore)} V${y(p.count)}`
  })
  if (pts.length) d += `H${x(BORE_MAX)}`
  const xticks = [lo, ...[20, 30, 40, 50, 60, 70].filter((t) => t > lo + 3), BORE_MAX]
  const yticks = Array.from(new Set([0, Math.round(maxY / 2), maxY]))
  const cur = pts.find((p) => p.bore === bore)?.count ?? 0
  const fs = tokenPx('size-12', 12)

  const click = (e: MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const b = Math.round(lo + ((e.clientX - r.left - PAD.l) / (w - PAD.l - PAD.r)) * (BORE_MAX - lo))
    onBore(Math.min(BORE_MAX, Math.max(lo, b)))
  }

  return (
    <section className="panel chart" data-testid="chart" aria-label="Fits vs. bore">
      <div className="panel-head">
        <h2 className="t-heading panel-title">
          <ChartStepper size={20} aria-hidden="true" />
          Fits vs. bore
        </h2>
      </div>
      <div ref={wrap} className="chart-plot">
        {w > 0 && (
          <svg width={w} height={H} onClick={click} role="img" aria-label={chartSummary(pts, bore)} data-testid="chart-svg">
            {yticks.map((t) => (
              <g key={`y${t}`}>
                <line x1={PAD.l} x2={w - PAD.r} y1={y(t)} y2={y(t)} stroke="var(--color-border-subtle)" strokeWidth={1} />
                <text x={PAD.l - 6} y={y(t) + fs / 3} textAnchor="end" className="chart-tick">
                  {t}
                </text>
              </g>
            ))}
            <line x1={PAD.l} x2={w - PAD.r} y1={y(0)} y2={y(0)} stroke="var(--color-line)" strokeWidth={1} />
            {xticks.map((t) => (
              <text key={`x${t}`} x={x(t)} y={H - PAD.b + fs + 4} textAnchor="middle" className="chart-tick">
                {t}
              </text>
            ))}
            <text x={(PAD.l + w - PAD.r) / 2} y={H - 4} textAnchor="middle" className="chart-axis">
              Housing bore (mm)
            </text>
            <path d={d} fill="none" stroke="var(--color-primary)" strokeWidth={2} />
            <line x1={x(bore)} x2={x(bore)} y1={PAD.t} y2={y(0)} stroke="var(--color-line-strong)" strokeWidth={1} />
            <text x={Math.min(x(bore) + 4, w - PAD.r - 64)} y={PAD.t - 8} className="chart-readout">
              {cur} fit at {bore} mm
            </text>
          </svg>
        )}
      </div>
      <p className="t-small muted" data-testid="chart-text">
        {chartSummary(pts, bore)}
      </p>
    </section>
  )
}

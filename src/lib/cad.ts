// CAD import and export (D15): dimensions as SolidWorks global-variable equations (.txt), a parameters CSV
// (Fusion 360, Onshape, Inventor, spreadsheets) and a DXF half-section sketch. Pure, no React, no DOM.
import { bearingById, type Bearing } from './catalog'
import { BORE_MAX, clampBore, clampWidth, outsideDiameter, WIDTH_MAX, WIDTH_MIN } from './housing'
import { SHAFT_MAX, SHAFT_MIN } from './shaft'
import { SHAFT_LENGTH_MM } from './weight'

export interface CadSpace {
  shaft: number
  bore: number
  width: number
  bearing: Bearing | null
}

export interface CadParam {
  name: string
  value: number
  comment: string
}

/** The exported variables, in mm. Names are valid in SolidWorks, Fusion 360 and Onshape. */
export function cadParams(s: CadSpace): CadParam[] {
  const p: CadParam[] = [
    { name: 'Shaft_d', value: s.shaft, comment: 'Shaft diameter' },
    { name: 'Shaft_length', value: SHAFT_LENGTH_MM, comment: 'Shaft length used for weights' },
    { name: 'Housing_bore', value: s.bore, comment: 'Housing bore diameter' },
    { name: 'Housing_width', value: s.width, comment: 'Housing width along the shaft' },
    { name: 'Housing_OD', value: outsideDiameter(s.bore), comment: 'Housing outside diameter' },
  ]
  if (s.bearing) {
    const b = s.bearing
    p.push(
      { name: 'Bearing_d', value: b.d, comment: `NSK ${b.id} bore` },
      { name: 'Bearing_D', value: b.D, comment: `NSK ${b.id} outside diameter` },
      { name: 'Bearing_B', value: b.B, comment: `NSK ${b.id} width` },
    )
  }
  return p
}

const n = (v: number) => String(Math.round(v * 1000) / 1000)

/** SolidWorks equations file: Tools › Equations › Link to external file. Comments follow an apostrophe. */
export const toEquations = (s: CadSpace) => cadParams(s).map((p) => `"${p.name}"= ${n(p.value)}mm '${p.comment}`).join('\r\n') + '\r\n'

/** CSV with a header row; values in mm. */
export function toCsv(s: CadSpace) {
  const rows = cadParams(s).map((p) => `${p.name},${n(p.value)},mm,"${p.comment}"`)
  if (s.bearing) rows.push(`Bearing_id,${s.bearing.id},,"NSK designation"`)
  return ['name,value,unit,comment', ...rows].join('\r\n') + '\r\n'
}

/** A file name like "bearing-fit-12x28x10.txt". */
export const cadFileName = (s: CadSpace, ext: 'txt' | 'csv' | 'dxf') => `bearing-fit-${n(s.shaft)}x${n(s.bore)}x${n(s.width)}.${ext}`

/**
 * DXF (R12, ASCII, mm) of the full section through the axis: x along the shaft, y radial. Layers SHAFT, HOUSING,
 * BEARING (outer outline of each ring, plus one ball circle per side) and CENTER (the axis). Opens as a sketch in any CAD.
 */
export function toDxf(s: CadSpace) {
  const out: string[] = ['0', 'SECTION', '2', 'HEADER', '9', '$INSUNITS', '70', '4', '0', 'ENDSEC', '0', 'SECTION', '2', 'ENTITIES']
  const line = (layer: string, x1: number, y1: number, x2: number, y2: number) =>
    out.push('0', 'LINE', '8', layer, '10', n(x1), '20', n(y1), '30', '0', '11', n(x2), '21', n(y2), '31', '0')
  const rect = (layer: string, x0: number, y0: number, x1: number, y1: number) => {
    line(layer, x0, y0, x1, y0)
    line(layer, x1, y0, x1, y1)
    line(layer, x1, y1, x0, y1)
    line(layer, x0, y1, x0, y0)
  }
  const L = SHAFT_LENGTH_MM / 2
  const O = outsideDiameter(s.bore)
  line('CENTER', -L - 5, 0, L + 5, 0)
  rect('SHAFT', -L, -s.shaft / 2, L, s.shaft / 2)
  for (const sg of [1, -1]) {
    rect('HOUSING', -s.width / 2, (sg * s.bore) / 2, s.width / 2, (sg * O) / 2)
    const b = s.bearing
    if (b) {
      const t = ((b.D - b.d) / 2) * 0.28 // ring thickness, as drawn in the app
      rect('BEARING', -b.B / 2, (sg * b.d) / 2, b.B / 2, sg * (b.d / 2 + t))
      rect('BEARING', -b.B / 2, sg * (b.D / 2 - t), b.B / 2, (sg * b.D) / 2)
      out.push('0', 'CIRCLE', '8', 'BEARING', '10', '0', '20', n((sg * (b.d + b.D)) / 4), '30', '0', '40', n(((b.D - b.d) / 2) * 0.32))
    }
  }
  out.push('0', 'ENDSEC', '0', 'EOF')
  return out.join('\r\n') + '\r\n'
}

export interface Imported {
  shaft?: number
  bore?: number
  width?: number
  bearingId?: string
  /** Names we read but don't use (for example Housing_OD, which follows from the bore here). */
  ignored: string[]
}

const ALIASES: Record<string, 'shaft' | 'bore' | 'width' | 'skip'> = {
  shaft_d: 'shaft', shaft: 'shaft', shaft_diameter: 'shaft', shaftdiameter: 'shaft',
  housing_bore: 'bore', bore: 'bore', housingbore: 'bore',
  housing_width: 'width', width: 'width', housingwidth: 'width',
  housing_od: 'skip', shaft_length: 'skip', bearing_d: 'skip', bearing_b: 'skip',
}
const UNIT: Record<string, number> = { '': 1, mm: 1, cm: 10, m: 1000, in: 25.4, '"': 25.4, inch: 25.4, inches: 25.4 }

/**
 * Reads a SolidWorks equations file, a parameters CSV or plain "Name = 12 mm" lines. Case and spaces in names are
 * ignored; inches, cm and m are converted to mm. A "Bearing_id" row or an "NSK 6001" comment names the bearing.
 */
export function parseCad(text: string): Imported {
  const r: Imported = { ignored: [] }
  for (const raw of text.split(/\r?\n/)) {
    const lineText = raw.trim()
    if (!lineText || /^name\s*,\s*value/i.test(lineText)) continue
    const [body, ...rest] = lineText.split("'")
    const comment = rest.join("'")
    let name = ''
    let valueText = ''
    let unitText = ''
    const csv = body.match(/^"?([^",=]+)"?\s*,\s*([^,]*)\s*(?:,\s*([^,]*))?/)
    const eq = body.match(/^"?([^"=]+)"?\s*=\s*(.+)$/)
    if (eq) {
      name = eq[1]
      valueText = eq[2]
    } else if (csv) {
      name = csv[1]
      valueText = csv[2]
      unitText = csv[3] ?? ''
    } else continue
    const key = name.trim().toLowerCase().replace(/\s+/g, '_')
    if (key === 'bearing_id' || key === 'bearing') {
      const id = valueText.replace(/"/g, '').trim()
      if (bearingById(id)) r.bearingId = bearingById(id)!.id
      continue
    }
    if (key === 'bearing_d' && !r.bearingId) {
      const m = (comment || lineText).match(/NSK\s+([0-9A-Z]+)/i)
      if (m && bearingById(m[1])) r.bearingId = bearingById(m[1])!.id
    }
    const target = ALIASES[key] ?? ALIASES[key.replace(/_/g, '')]
    if (!target) continue
    if (target === 'skip') {
      r.ignored.push(name.trim())
      continue
    }
    const m = valueText.trim().match(/^(-?\d+(?:\.\d+)?)\s*([a-z"]*)/i)
    if (!m) continue
    const factor = UNIT[(m[2] || unitText.trim()).toLowerCase()]
    if (factor === undefined) continue
    r[target] = Math.round(Number(m[1]) * factor * 100) / 100
  }
  return r
}

export interface ImportPlan {
  shaft: number
  bore: number
  width: number
  bearingId: string | null
  /** One line per value the app had to change, e.g. "Width 30 mm is above 25 mm, so it's set to 25 mm". */
  notes: string[]
}

/**
 * What applying an import will do, using the app's own rules: the shaft keeps one decimal and stays within
 * 1 to 78 mm, the bore rounds to whole mm between shaft + 2 and 80, the width rounds to whole mm between 4 and 25,
 * and a bearing is chosen only if its bore matches the shaft. Missing values keep the current ones.
 */
export function planImport(r: Imported, cur: { shaft: number; bore: number; width: number }): ImportPlan | null {
  if (r.shaft === undefined && r.bore === undefined && r.width === undefined && !r.bearingId) return null
  const notes: string[] = []
  const mm = (v: number) => `${n(v)} mm`
  let shaft = cur.shaft
  if (r.shaft !== undefined) {
    shaft = Math.min(SHAFT_MAX, Math.max(SHAFT_MIN, Math.round(r.shaft * 10) / 10))
    if (shaft !== r.shaft) notes.push(`Shaft ${mm(r.shaft)} is set to ${mm(shaft)} (1 to ${SHAFT_MAX} mm, 0.1 mm steps)`)
  }
  const wantBore = r.bore ?? cur.bore
  const bore = clampBore(Math.round(wantBore), shaft)
  if (bore !== wantBore) notes.push(`Bore ${mm(wantBore)} is set to ${mm(bore)} (shaft + 2 to ${BORE_MAX} mm, whole mm)`)
  const wantWidth = r.width ?? cur.width
  const width = clampWidth(Math.round(wantWidth))
  if (width !== wantWidth) notes.push(`Width ${mm(wantWidth)} is set to ${mm(width)} (${WIDTH_MIN} to ${WIDTH_MAX} mm, whole mm)`)
  let bearingId: string | null = null
  if (r.bearingId) {
    const b = bearingById(r.bearingId)
    if (b && b.d === shaft) bearingId = b.id
    else notes.push(`Bearing ${r.bearingId} needs a ${mm(b?.d ?? 0)} shaft, so it isn't chosen`)
  }
  return { shaft, bore, width, bearingId, notes }
}

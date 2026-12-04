// D15 CAD import/export: formats round-trip and convert units.
import { describe, expect, it } from 'vitest'
import { bearingById } from '../catalog'
import { cadFileName, parseCad, planImport, toCsv, toDxf, toEquations } from '../cad'

const alex = { shaft: 12, bore: 28, width: 10, bearing: bearingById('6001')! }

describe('CAD export (D15)', () => {
  it('SolidWorks equations: one quoted global variable per line, in mm', () => {
    const t = toEquations(alex)
    expect(t).toContain('"Shaft_d"= 12mm \'Shaft diameter')
    expect(t).toContain('"Housing_bore"= 28mm')
    expect(t).toContain('"Housing_width"= 10mm')
    expect(t).toContain('"Housing_OD"= 50mm')
    expect(t).toContain('"Bearing_D"= 28mm \'NSK 6001 outside diameter')
  })
  it('CSV has a header row and the bearing ID', () => {
    const t = toCsv(alex).split('\r\n')
    expect(t[0]).toBe('name,value,unit,comment')
    expect(t).toContain('Housing_bore,28,mm,"Housing bore diameter"')
    expect(t).toContain('Bearing_id,6001,,"NSK designation"')
  })
  it('DXF: valid R12 skeleton in mm, shaft + housing + bearing outlines on both sides', () => {
    const t = toDxf(alex)
    expect(t.startsWith('0\r\nSECTION')).toBe(true)
    expect(t.trim().endsWith('EOF')).toBe(true)
    // centerline 1 + shaft 4 + per side (housing 4 + rings 8) × 2 = 29 lines, 2 ball circles
    expect(t.match(/\r\nLINE\r\n/g)).toHaveLength(29)
    expect(t.match(/\r\nCIRCLE\r\n/g)).toHaveLength(2)
    expect(cadFileName(alex, 'dxf')).toBe('bearing-fit-12x28x10.dxf')
  })
})

describe('CAD import (D15)', () => {
  it('round-trips the equations file and the CSV', () => {
    for (const text of [toEquations(alex), toCsv(alex)]) {
      const r = parseCad(text)
      expect([r.shaft, r.bore, r.width, r.bearingId]).toEqual([12, 28, 10, '6001'])
      expect(r.ignored).toContain('Housing_OD')
    }
  })
  it('reads loose "Name = value unit" lines and converts inches', () => {
    const r = parseCad('Shaft diameter = 0.5 in\nbore = 3.2 cm\n"Width" = 12\n"D1@Sketch1" = 40mm')
    expect([r.shaft, r.bore, r.width]).toEqual([12.7, 32, 12])
  })
  it('finds nothing in a file without these names', () => {
    expect(parseCad('hello\n"D1@Sketch1"= 40mm')).toEqual({ ignored: [] })
  })
})

describe('import plan (D15)', () => {
  const cur = { shaft: 12, bore: 28, width: 10 }
  it('applies the app rules and explains each change', () => {
    const p = planImport({ shaft: 12.7, bore: 31.6, width: 30, bearingId: '6001', ignored: [] }, cur)!
    expect([p.shaft, p.bore, p.width, p.bearingId]).toEqual([12.7, 32, 25, null])
    expect(p.notes).toEqual([
      'Bore 31.6 mm is set to 32 mm (shaft + 2 to 80 mm, whole mm)',
      'Width 30 mm is set to 25 mm (4 to 25 mm, whole mm)',
      'Bearing 6001 needs a 12 mm shaft, so it isn\'t chosen',
    ])
  })
  it('keeps current values for missing ones and chooses a matching bearing', () => {
    expect(planImport({ bore: 34, bearingId: '6201', ignored: [] }, cur)).toEqual({ shaft: 12, bore: 34, width: 10, bearingId: '6201', notes: [] })
    expect(planImport({ ignored: ['Housing_OD'] }, cur)).toBeNull()
  })
})

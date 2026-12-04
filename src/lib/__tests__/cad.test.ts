// D15 CAD import/export: formats round-trip and convert units.
import { describe, expect, it } from 'vitest'
import { bearingById } from '../catalog'
import { cadFileName, fileKind, parseCad, planImport, skippedBanner, skippedLine, toCsv, toDxf, toEquations, unreadableError } from '../cad'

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
    expect(parseCad('hello\n"D1@Sketch1"= 40mm')).toEqual({ ignored: [], problems: [] })
  })
})

describe('import plan (D15)', () => {
  const cur = { shaft: 12, bore: 28, width: 10 }
  it('applies the app rules and explains each change', () => {
    const p = planImport({ shaft: 12.7, bore: 31.6, width: 30, bearingId: '6001', ignored: [], problems: [] }, cur)!
    expect([p.shaft, p.bore, p.width, p.bearingId]).toEqual([12.7, 32, 25, null])
    expect(p.notes).toEqual([
      'Bore 31.6 mm is set to 32 mm (shaft + 2 to 80 mm, whole mm)',
      'Width 30 mm is set to 25 mm (4 to 25 mm, whole mm)',
      'Bearing 6001 needs a 12 mm shaft, so it isn\'t chosen',
    ])
  })
  it('keeps current values for missing ones and chooses a matching bearing', () => {
    expect(planImport({ bore: 34, bearingId: '6201', ignored: [], problems: [] }, cur)).toEqual({ shaft: 12, bore: 34, width: 10, bearingId: '6201', notes: [], skipped: [] })
    expect(planImport({ ignored: ['Housing_OD'], problems: [] }, cur)).toBeNull()
  })
})

describe('import edge cases (D15)', () => {
  it('reads a Fusion-style CSV (Name, Unit, Expression, Value) from the Expression column', () => {
    const r = parseCad('Name,Unit,Expression,Value,Comments\nShaft_d,mm,12 mm,1.2,shaft\nHousing_bore,mm,32 mm,3.2,"bore, machined"\nHousing_width,in,0.5 in,1.27,')
    expect([r.shaft, r.bore, r.width]).toEqual([12, 32, 12.7])
  })
  it('reports recognised names with unreadable values instead of skipping them', () => {
    const r = parseCad('"Shaft_d"= 12mm\n"Housing_bore"= twelve mm\n"Housing_width"= 10 furlongs\n"Bore" = -3 mm\nwidth =')
    expect(r.shaft).toBe(12)
    expect(r.bore).toBeUndefined()
    expect(r.problems.map((p) => `${p.field}: ${p.name} = ${p.value}`)).toEqual(['bore: Housing_bore = twelve mm', 'width: Housing_width = 10 furlongs', 'bore: Bore = -3 mm', 'width: width = empty'])
    const p = planImport(r, { shaft: 12, bore: 28, width: 10 })!
    expect(p.notes).toEqual([])
    expect(p.skipped.map(skippedLine)).toEqual([
      'Housing_bore ("twelve mm") couldn\'t be read, so the bore stays 28 mm',
      'Housing_width ("10 furlongs") couldn\'t be read, so the width stays 10 mm',
      'Bore ("-3 mm") couldn\'t be read, so the bore stays 28 mm',
      'width ("empty") couldn\'t be read, so the width stays 10 mm',
    ])
    expect(skippedBanner('arm.txt', p.skipped.slice(0, 1))).toBe('Couldn\'t read Housing_bore ("twelve mm") in arm.txt, so the bore stayed 28 mm.')
    expect(skippedBanner('arm.txt', p.skipped)).toBe('Couldn\'t read 4 values in arm.txt, so these stayed as they were: bore 28 mm, width 10 mm.')
  })
  it('does not warn about a bad line when another line sets the same value', () => {
    const p = planImport(parseCad('"Housing_bore"= twelve mm\nbore = 32 mm'), { shaft: 12, bore: 28, width: 10 })!
    expect(p.bore).toBe(32)
    expect(p.skipped).toEqual([])
  })
  it('explains a file whose values are all unreadable', () => {
    const r = parseCad('"Housing_bore"= twelve mm')
    expect(planImport(r, { shaft: 12, bore: 28, width: 10 })).toBeNull()
    expect(unreadableError(r.problems)).toBe('Couldn\'t read Housing_bore ("twelve mm"). Use a length like 12 mm or 0.5 in.')
  })
  it('tells Excel, binary and empty files apart from text', () => {
    const b = (...n: number[]) => new Uint8Array(n)
    expect(fileKind('params.xlsx', b(0x50, 0x4b, 3, 4))).toBe('excel')
    expect(fileKind('renamed.csv', b(0x50, 0x4b, 3, 4))).toBe('excel')
    expect(fileKind('old.xls', b(0xd0, 0xcf, 0x11, 0xe0))).toBe('excel')
    expect(fileKind('photo.txt', b(0x89, 0x50, 0x4e, 0x47, 0, 0))).toBe('binary')
    expect(fileKind('empty.txt', b())).toBe('empty')
    expect(fileKind('blank.txt', new TextEncoder().encode('  \n \n'))).toBe('empty')
    expect(fileKind('ok.txt', new TextEncoder().encode('"Shaft_d"= 12mm'))).toBe('text')
  })
})

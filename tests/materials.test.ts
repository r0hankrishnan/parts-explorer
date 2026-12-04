// D18: per-part material lists and material-aware mounting notes.
import { describe, expect, it } from 'vitest'
import { bearingById, materialByName, materialsFor } from '../src/lib/catalog'
import { mountingNotes } from '../src/content/copy'
import { DEFAULTS, parseSaved, reducer } from '../src/state/store'

const names = (part: 'shaft' | 'housing') => materialsFor(part).map((m) => m.name)
const b6001 = bearingById('6001')!
const notes = (shaft: string, housing: string) => mountingNotes(b6001, materialByName(shaft), materialByName(housing))

describe('D18 material lists', () => {
  it('offers only metals for the shaft', () => {
    expect(names('shaft')).toEqual(['Carbon steel', '4140 alloy steel', 'Stainless steel 304', 'Aluminum 7075', 'Titanium Ti-6Al-4V'])
  })
  it('offers metals, cast iron and plastics for the housing', () => {
    expect(names('housing')).toEqual([
      'Carbon steel', 'Stainless steel 304', 'Aluminum 6061', 'Aluminum 7075', 'Gray cast iron', 'Brass',
      'Acetal (Delrin)', 'Nylon 6/6', 'PLA, 3D printed, solid', 'PETG, 3D printed, solid',
    ])
  })
  it('keeps the densities the requirement weights depend on', () => {
    expect([materialByName('Carbon steel').density, materialByName('Aluminum 6061').density]).toEqual([7.85, 2.7])
  })
  it('renders plastics without metalness', () => {
    expect(['Acetal (Delrin)', 'Nylon 6/6', 'PLA, 3D printed, solid', 'PETG, 3D printed, solid'].map((n) => materialByName(n).metal)).toEqual([false, false, false, false])
    expect(materialByName('Gray cast iron').metal).toBe(true)
  })
})

describe('D18 store keeps each part to its list', () => {
  it('ignores a plastic shaft', () => {
    expect(reducer(DEFAULTS, { type: 'material', part: 'shaft', name: 'PLA, 3D printed, solid' }).shaftMat).toBe('Carbon steel')
    expect(reducer(DEFAULTS, { type: 'material', part: 'housing', name: 'PLA, 3D printed, solid' }).housingMat).toBe('PLA, 3D printed, solid')
  })
  it('resets a saved PLA shaft to carbon steel', () => {
    const s = parseSaved(JSON.stringify({ ...DEFAULTS, shaftMat: 'PLA, 3D printed, solid', housingMat: 'Gray cast iron' }))
    expect(s && s !== 'empty' && [s.shaftMat, s.housingMat]).toEqual(['Carbon steel', 'Gray cast iron'])
  })
})

describe('D18 mounting notes', () => {
  it('steel or cast iron housing: the press-fit line only', () => {
    expect(notes('Carbon steel', 'Gray cast iron')).toEqual(['Bore housing to 28 mm for a light press fit'])
  })
  it('aluminum housing (the default): warns about expansion', () => {
    expect(notes('Carbon steel', 'Aluminum 6061')).toEqual([
      'Bore housing to 28 mm for a light press fit',
      'Aluminum expands more than the bearing when warm: fit slightly tighter or add a retaining ring',
    ])
  })
  it('plastic housing: warns about creep', () => {
    expect(notes('Carbon steel', 'Nylon 6/6')[1]).toBe('Plastic creeps and loosens over time: add a retaining lip or adhesive')
  })
  it('printed housing: print and test instead of boring', () => {
    expect(notes('Carbon steel', 'PETG, 3D printed, solid')[0]).toBe('Print the bore at 28 mm, then test the fit')
  })
  it('aluminum and titanium shafts add a shaft note', () => {
    expect(notes('Aluminum 7075', 'Gray cast iron')[1]).toBe('Aluminum shaft: the bearing seat wears, so keep loads light or add a steel sleeve')
    expect(notes('Titanium Ti-6Al-4V', 'Gray cast iron')[1]).toBe('Titanium shaft: grease the seat before pressing to stop galling')
  })
})

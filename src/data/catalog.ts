// Bearing catalog, hardcoded for the demo. AI-assisted (Claude); see ATTRIBUTION.md.
// Dimensions follow standard ISO series (bore d, outer diameter D, width B, all in mm).
// C is the dynamic load rating in kN. Values are approximate catalog figures, not certified data.

export type TypeKey = 'dg' | 'ac' | 'cr' | 'tr' | 'nr' | 'xr'

export interface Bearing {
  id: string
  type: TypeKey
  d: number
  D: number
  B: number
  C: number
}

export interface BearingType {
  name: string
  blurb: string
  takesAxial: boolean
}

export const TYPES: Record<TypeKey, BearingType> = {
  dg: { name: 'Deep groove ball', blurb: 'All-rounder for radial load with light axial load. Quiet, cheap, easy to source.', takesAxial: true },
  ac: { name: 'Angular contact ball', blurb: 'Takes combined radial and axial load. Usually mounted as a pair.', takesAxial: true },
  cr: { name: 'Cylindrical roller', blurb: 'High radial capacity for its size. Takes no axial load in this NU design.', takesAxial: false },
  tr: { name: 'Tapered roller', blurb: 'Heavy combined loads. Mounted in opposed pairs with preload.', takesAxial: true },
  nr: { name: 'Needle roller', blurb: 'Very thin radial section. NK and HK types run directly on a hardened shaft. No axial load.', takesAxial: false },
  xr: { name: 'Crossed roller', blurb: 'Radial, axial and tilting loads in one thin bearing. Common in robot joints.', takesAxial: true },
}

export const TYPE_ORDER: TypeKey[] = ['dg', 'ac', 'cr', 'tr', 'nr', 'xr']

/** Needle bearings without an inner ring run directly on the shaft. */
export const hasInnerRing = (b: Bearing) => !(b.id.startsWith('NK') || b.id.startsWith('HK'))

// [id, type, d, D, B, C]
type Row = [string, TypeKey, number, number, number, number]
const ROWS: Row[] = [
  // 10 mm
  ['61800', 'dg', 10, 19, 5, 1.38], ['61900', 'dg', 10, 22, 6, 2.7], ['6000', 'dg', 10, 26, 8, 4.75], ['6200', 'dg', 10, 30, 9, 5.4], ['6300', 'dg', 10, 35, 11, 8.52],
  ['7200 BE', 'ac', 10, 30, 9, 7.02], ['7300 BE', 'ac', 10, 35, 11, 10.8],
  ['HK 1012', 'nr', 10, 14, 12, 4.6], ['NK 10/16', 'nr', 10, 17, 16, 6.3], ['NA 4900', 'nr', 10, 22, 13, 8.6],
  // 12 mm
  ['61801', 'dg', 12, 21, 5, 1.43], ['61901', 'dg', 12, 24, 6, 2.91], ['6001', 'dg', 12, 28, 8, 5.4], ['6201', 'dg', 12, 32, 10, 7.28], ['6301', 'dg', 12, 37, 12, 10.1],
  ['7201 BE', 'ac', 12, 32, 10, 7.61], ['7301 BE', 'ac', 12, 37, 12, 12.1],
  ['HK 1212', 'nr', 12, 18, 12, 5.9], ['NK 12/16', 'nr', 12, 19, 16, 7], ['NA 4901', 'nr', 12, 24, 13, 9.5],
  // 15 mm
  ['61802', 'dg', 15, 24, 5, 1.56], ['61902', 'dg', 15, 28, 7, 4.36], ['6002', 'dg', 15, 32, 9, 5.85], ['6202', 'dg', 15, 35, 11, 8.06], ['6302', 'dg', 15, 42, 13, 11.9],
  ['7202 BE', 'ac', 15, 35, 11, 8.32], ['7302 BE', 'ac', 15, 42, 13, 13],
  ['NU 202 ECP', 'cr', 15, 35, 11, 12.5],
  ['30202', 'tr', 15, 35, 11.75, 17],
  ['HK 1512', 'nr', 15, 21, 12, 7.3], ['NK 15/16', 'nr', 15, 22, 16, 8.6], ['NA 4902', 'nr', 15, 28, 13, 10.2],
  // 17 mm
  ['61803', 'dg', 17, 26, 5, 1.68], ['61903', 'dg', 17, 30, 7, 4.62], ['6003', 'dg', 17, 35, 10, 6.37], ['6203', 'dg', 17, 40, 12, 9.95], ['6303', 'dg', 17, 47, 14, 14.3],
  ['7203 BE', 'ac', 17, 40, 12, 11.1], ['7303 BE', 'ac', 17, 47, 14, 15.9],
  ['NU 203 ECP', 'cr', 17, 40, 12, 17.2], ['NU 303 ECP', 'cr', 17, 47, 14, 24.6],
  ['30203', 'tr', 17, 40, 13.25, 22], ['30303', 'tr', 17, 47, 15.25, 29],
  ['NK 17/16', 'nr', 17, 24, 16, 9.6], ['NA 4903', 'nr', 17, 30, 13, 11.5],
  // 20 mm
  ['61804', 'dg', 20, 32, 7, 4.03], ['61904', 'dg', 20, 37, 9, 6.37], ['16004', 'dg', 20, 42, 8, 7.28], ['6004', 'dg', 20, 42, 12, 9.95], ['6204', 'dg', 20, 47, 14, 13.5], ['6304', 'dg', 20, 52, 15, 16.8],
  ['71904 CD', 'ac', 20, 37, 9, 6.89], ['7204 BE', 'ac', 20, 47, 14, 13.3], ['7304 BE', 'ac', 20, 52, 15, 19],
  ['NU 204 ECP', 'cr', 20, 47, 14, 28.5], ['NU 2204 ECP', 'cr', 20, 47, 18, 38], ['NU 304 ECP', 'cr', 20, 52, 15, 35.5],
  ['32004 X', 'tr', 20, 42, 15, 24.2], ['30204', 'tr', 20, 47, 15.25, 27.5], ['30304', 'tr', 20, 52, 16.25, 33],
  ['HK 2016', 'nr', 20, 26, 16, 11.4], ['NK 20/16', 'nr', 20, 28, 16, 11], ['NA 4904', 'nr', 20, 37, 17, 21.6],
  ['RB 2008', 'xr', 20, 36, 8, 3.23],
  // 25 mm
  ['61805', 'dg', 25, 37, 7, 4.36], ['61905', 'dg', 25, 42, 9, 7.02], ['16005', 'dg', 25, 47, 8, 8.06], ['6005', 'dg', 25, 47, 12, 11.9], ['6205', 'dg', 25, 52, 15, 14.8], ['6305', 'dg', 25, 62, 17, 23.4],
  ['71905 CD', 'ac', 25, 42, 9, 7.41], ['7205 BE', 'ac', 25, 52, 15, 15.6], ['7305 BE', 'ac', 25, 62, 17, 26.5],
  ['NU 205 ECP', 'cr', 25, 52, 15, 32.5], ['NU 2205 ECP', 'cr', 25, 52, 18, 39], ['NU 305 ECP', 'cr', 25, 62, 17, 46.5],
  ['32005 X', 'tr', 25, 47, 15, 27], ['30205', 'tr', 25, 52, 16.25, 32.5], ['30305', 'tr', 25, 62, 18.25, 46.8],
  ['HK 2516', 'nr', 25, 32, 16, 14.5], ['NK 25/20', 'nr', 25, 33, 20, 18.5], ['NA 4905', 'nr', 25, 42, 17, 23.7],
  ['RB 2508', 'xr', 25, 41, 8, 3.43],
  // 30 mm
  ['61806', 'dg', 30, 42, 7, 4.49], ['61906', 'dg', 30, 47, 9, 7.28], ['16006', 'dg', 30, 55, 9, 11.9], ['6006', 'dg', 30, 55, 13, 13.8], ['6206', 'dg', 30, 62, 16, 20.3], ['6306', 'dg', 30, 72, 19, 29.6],
  ['71906 CD', 'ac', 30, 47, 9, 7.8], ['7206 BE', 'ac', 30, 62, 16, 24], ['7306 BE', 'ac', 30, 72, 19, 35.5],
  ['NU 206 ECP', 'cr', 30, 62, 16, 44], ['NU 2206 ECP', 'cr', 30, 62, 20, 55], ['NU 306 ECP', 'cr', 30, 72, 19, 58.5],
  ['32006 X', 'tr', 30, 55, 17, 35.8], ['30206', 'tr', 30, 62, 17.25, 40.2], ['30306', 'tr', 30, 72, 20.75, 58.3],
  ['HK 3016', 'nr', 30, 37, 16, 15.4], ['NK 30/20', 'nr', 30, 40, 20, 20.9], ['NA 4906', 'nr', 30, 47, 17, 25.1],
  ['RB 3010', 'xr', 30, 55, 10, 7.35],
]

export const CATALOG: Bearing[] = ROWS.map(([id, type, d, D, B, C]) => ({ id, type, d, D, B, C }))

/** Standard bearing bore sizes the catalog covers. */
export const SHAFT_SIZES = [10, 12, 15, 17, 20, 25, 30]

export const byId = (id: string | null) => CATALOG.find((b) => b.id === id) ?? null

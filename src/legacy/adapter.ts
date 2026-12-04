// TEMPORARY (Phase 1 → removed when the old pages are replaced): the old prototype's fit API, fed from the new
// catalog (src/lib/catalog.ts), so the old UI still compiles. New code must use src/lib directly.
import { BEARINGS, SHAFT_SIZES as SIZES } from '../lib/catalog'

export type TypeKey = 'dg' | 'ac' | 'cr' | 'tr' | 'nr' | 'xr'
export interface Bearing { id: string; type: TypeKey; d: number; D: number; B: number; C: number }
export const TYPES: Record<TypeKey, { name: string; blurb: string; takesAxial: boolean }> = {
  dg: { name: 'Deep groove ball', blurb: 'All-rounder for radial load with light axial load.', takesAxial: true },
  ac: { name: 'Angular contact ball', blurb: 'Takes combined radial and axial load. Usually mounted as a pair.', takesAxial: true },
  cr: { name: 'Cylindrical roller', blurb: '', takesAxial: false },
  tr: { name: 'Tapered roller', blurb: '', takesAxial: true },
  nr: { name: 'Needle roller', blurb: '', takesAxial: false },
  xr: { name: 'Crossed roller', blurb: '', takesAxial: true },
}
export const TYPE_ORDER: TypeKey[] = ['dg', 'ac']
export const CATALOG: Bearing[] = BEARINGS.map((b) => ({ id: b.id, type: b.type === 'Deep groove ball' ? 'dg' : 'ac', d: b.d, D: b.D, B: b.B, C: b.Cr }))
export const SHAFT_SIZES = [...SIZES]
export const byId = (id: string | null) => CATALOG.find((b) => b.id === id) ?? null
export const hasInnerRing = (b: Bearing) => Boolean(b)

export interface Space {
  shaft: number // shaft diameter, mm (equals the bearing bore)
  bore: number // housing bore diameter, mm
  width: number // axial space available in the housing, mm
  minC: number // minimum dynamic load rating, kN
  axial: boolean // does the joint carry axial (thrust) load?
}

export interface Result extends Bearing {
  overD: number // mm the outer diameter exceeds the bore (<= 0 means it clears)
  overB: number // mm the width exceeds the axial space
  lowC: boolean
  noAxial: boolean
  fit: boolean
  /** Only the housing size blocks it, so resizing the housing would fix it. */
  fixable: boolean
  near: boolean
  short: string[]
  long: string[]
}

export const r2 = (n: number) => Math.round(n * 100) / 100
export const fmt = (n: number) => String(r2(n))

export function evaluate(b: Bearing, s: Space): Result {
  const overD = r2(b.D - s.bore)
  const overB = r2(b.B - s.width)
  const lowC = b.C < s.minC
  const noAxial = s.axial && !TYPES[b.type].takesAxial
  const dimsOk = overD <= 0 && overB <= 0
  const fit = dimsOk && !lowC && !noAxial
  const short: string[] = []
  const long: string[] = []
  if (overD > 0) {
    short.push(`Outer diameter ${fmt(overD)} mm too large`)
    long.push(`Outer diameter ${fmt(b.D)} mm is ${fmt(overD)} mm larger than the ${fmt(s.bore)} mm housing bore`)
  }
  if (overB > 0) {
    short.push(`${fmt(overB)} mm too wide`)
    long.push(`Width ${fmt(b.B)} mm is ${fmt(overB)} mm more than the ${fmt(s.width)} mm axial space`)
  }
  if (lowC) {
    short.push(`Load rating below ${fmt(s.minC)} kN`)
    long.push(`Load rating ${fmt(b.C)} kN is below your ${fmt(s.minC)} kN minimum`)
  }
  if (noAxial) {
    short.push('Takes no axial load')
    long.push(`${TYPES[b.type].name} bearings of this design cannot carry the axial load you set`)
  }
  const fixable = !dimsOk && !lowC && !noAxial
  const near = !fit && overD <= 6 && overB <= 5
  return { ...b, overD, overB, lowC, noAxial, fit, fixable, near, short, long }
}

export const forShaft = (shaft: number) => CATALOG.filter((b) => b.d === shaft)

export const evaluateAll = (s: Space) => forShaft(s.shaft).map((b) => evaluate(b, s))

/** Smallest housing that fits bearing b without shrinking the current one. */
export function autoFit(b: Bearing, s: Space) {
  return { bore: Math.max(s.bore, Math.ceil(b.D)), width: Math.max(s.width, b.B) }
}

/** Slider limits for a shaft size, wide enough to reach every bearing in the catalog. */
export function ranges(shaft: number) {
  const list = forShaft(shaft)
  const minD = Math.min(...list.map((b) => b.D))
  const maxD = Math.max(...list.map((b) => b.D))
  const maxB = Math.max(...list.map((b) => b.B))
  return {
    boreMin: Math.max(shaft + 4, Math.floor(minD) - 4),
    boreMax: Math.ceil(maxD) + 6,
    widthMin: 4,
    widthMax: Math.ceil(maxB) + 4,
  }
}

/** A sensible starting housing for a shaft: fits the smaller bearings, not the larger ones. */
export function defaultSpace(shaft: number): Pick<Space, 'bore' | 'width'> {
  const ds = [...new Set(forShaft(shaft).map((b) => b.D))].sort((a, b) => a - b)
  const bore = Math.ceil(ds[Math.floor(ds.length * 0.65)] ?? shaft + 20) + 2
  return { bore, width: 14 }
}

const best = (list: Result[]) => list.reduce<Result | null>((t, r) => (!t || r.C > t.C ? r : t), null)

export interface Upgrade {
  to: number
  delta: number
  unlocks: string[]
  bestBefore: number
  bestAfter: number
}

/** The next housing increase (bore or width) that unlocks more bearings, and what it gains. */
export function upgrades(s: Space) {
  const rows = evaluateAll(s)
  const fits = rows.filter((r) => r.fit)
  const bestNow = best(fits)
  const make = (cands: Result[], key: 'D' | 'B', cur: number): Upgrade | null => {
    if (!cands.length) return null
    const to = Math.min(...cands.map((r) => r[key]))
    const unl = cands.filter((r) => r[key] === to)
    return { to, delta: r2(to - cur), unlocks: unl.map((r) => r.id), bestBefore: bestNow?.C ?? 0, bestAfter: best([...fits, ...unl])!.C }
  }
  return {
    bestNow,
    bore: make(rows.filter((r) => r.fixable && r.overB <= 0), 'D', s.bore),
    width: make(rows.filter((r) => r.fixable && r.overD <= 0), 'B', s.width),
  }
}

/** Number of bearings that fit at each bore size, for the bar strip. */
export function fitCurve(s: Space) {
  const { boreMin, boreMax } = ranges(s.shaft)
  const out: { bore: number; count: number }[] = []
  for (let bore = boreMin; bore <= boreMax; bore++) out.push({ bore, count: evaluateAll({ ...s, bore }).filter((r) => r.fit).length })
  return out
}

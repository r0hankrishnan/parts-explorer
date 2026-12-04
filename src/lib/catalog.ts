// Typed loader for src/data/catalog.json (50 NSK bearings + 9 materials). Pure; no React.
import data from '../data/catalog.json'

export type BearingType = 'Deep groove ball' | 'Angular contact ball'
export type LinkKind = 'exact' | 'series'

export interface Bearing {
  id: string
  type: BearingType
  d: number
  D: number
  B: number
  Cr: number
  mass?: number
  da_min?: number
  Da_max?: number
  r_min?: number
  source: string
  link: string
  linkKind: LinkKind
}

export interface Material {
  name: string
  density: number
  /** Material swatch color: data, not a token (style guide §2.8). */
  color: string
  /** Metals render with metalness; plastics don't (style guide §12). */
  metal: boolean
}

const PLASTICS = /acetal|nylon|pla/i

/** 'series' when NSK's link is a family page (contains "/products/"), else 'exact'. */
export const linkKind = (link: string): LinkKind => (link.includes('/products/') ? 'series' : 'exact')

type RawBearing = Omit<Bearing, 'linkKind' | 'type'> & { type: string }

export const BEARINGS: readonly Bearing[] = (data.bearings as RawBearing[]).map((b) => ({
  ...b,
  type: b.type as BearingType,
  linkKind: linkKind(b.link),
}))

export const MATERIALS: readonly Material[] = data.materials.map((m) => ({ ...m, metal: !PLASTICS.test(m.name) }))

export const DEFAULT_SHAFT_MATERIAL = 'Carbon steel'
export const DEFAULT_HOUSING_MATERIAL = 'Aluminum 6061'

/** Shaft sizes the catalog covers, ascending (10, 12, 15, 17, 20, 25, 30). */
export const SHAFT_SIZES: readonly number[] = [...new Set(BEARINGS.map((b) => b.d))].sort((a, b) => a - b)

export const bearingById = (id: string | null | undefined): Bearing | undefined => BEARINGS.find((b) => b.id === id)
export const bearingsForShaft = (shaft: number): Bearing[] => BEARINGS.filter((b) => b.d === shaft)
export const materialByName = (name: string): Material =>
  MATERIALS.find((m) => m.name === name) ?? MATERIALS.find((m) => m.name === DEFAULT_SHAFT_MATERIAL)!

/** Short type name for pills: "Deep groove" / "Angular contact". */
export const shortType = (t: BearingType) => (t === 'Deep groove ball' ? 'Deep groove' : 'Angular contact')

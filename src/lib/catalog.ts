// Typed loader for src/data/catalog.json (50 NSK bearings + 12 materials). Pure; no React.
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

export type Part = 'shaft' | 'housing'
/** How a housing of this material holds a press-fitted bearing (D18). */
export type HousingFit = 'standard' | 'expands' | 'creeps' | 'printed'
/** What to watch for when this material is the shaft (D18). */
export type ShaftNote = 'soft' | 'galls'

export interface Material {
  name: string
  density: number
  /** Material swatch color: data, not a token (style guide §2.8). */
  color: string
  /** Which parts this material is offered for (D18): plastics are housing only, shafts are metals. */
  parts: Part[]
  housingFit?: HousingFit
  shaftNote?: ShaftNote
  /** Metals render with metalness; plastics don't (style guide §12). */
  metal: boolean
}

type RawMaterial = Omit<Material, 'metal' | 'parts' | 'housingFit' | 'shaftNote'> & { parts: string[]; housingFit?: string; shaftNote?: string }

/** 'series' when NSK's link is a family page (contains "/products/"), else 'exact'. */
export const linkKind = (link: string): LinkKind => (link.includes('/products/') ? 'series' : 'exact')

type RawBearing = Omit<Bearing, 'linkKind' | 'type'> & { type: string }

export const BEARINGS: readonly Bearing[] = (data.bearings as RawBearing[]).map((b) => ({
  ...b,
  type: b.type as BearingType,
  linkKind: linkKind(b.link),
}))

export const MATERIALS: readonly Material[] = (data.materials as RawMaterial[]).map((m) => ({
  ...m,
  parts: m.parts as Part[],
  housingFit: m.housingFit as HousingFit | undefined,
  shaftNote: m.shaftNote as ShaftNote | undefined,
  metal: m.housingFit !== 'creeps' && m.housingFit !== 'printed',
}))

/** The materials offered for one part, in catalog order (D18). */
export const materialsFor = (part: Part): Material[] => MATERIALS.filter((m) => m.parts.includes(part))
export const allowedFor = (part: Part, name: string) => materialsFor(part).some((m) => m.name === name)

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

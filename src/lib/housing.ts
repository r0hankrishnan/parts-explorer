// Housing outside diameter (R3 update): starts at 50 mm, always at least bore + 6 (3 mm wall each side).
export const MIN_OUTSIDE_D = 50
export const WALL = 3
export const outsideDiameter = (bore: number) => Math.max(MIN_OUTSIDE_D, bore + 2 * WALL)
export const outsideGrew = (bore: number) => outsideDiameter(bore) > MIN_OUTSIDE_D

/** Drag/field limits (requirements-review edit 4). */
export const BORE_MAX = 80
export const WIDTH_MIN = 4
export const WIDTH_MAX = 25
export const boreMin = (shaft: number) => shaft + 2
export const clampBore = (bore: number, shaft: number) => Math.min(BORE_MAX, Math.max(boreMin(shaft), bore))
export const clampWidth = (width: number) => Math.min(WIDTH_MAX, Math.max(WIDTH_MIN, width))

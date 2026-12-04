// App mark (style guide §7.1): a ball bearing seen end-on, outer ring, inner ring and 8 balls. Not an icon:
// it only sits beside the app name. Drawn in currentColor; public/favicon.svg is the same drawing in --color-primary.
const BALLS = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2
  return [12 + Math.sin(a) * 7.25, 12 - Math.cos(a) * 7.25] as const
})

export function BrandMark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="brand-mark">
      <circle cx={12} cy={12} r={10.25} fill="none" stroke="currentColor" strokeWidth={1.5} />
      <circle cx={12} cy={12} r={4.25} fill="none" stroke="currentColor" strokeWidth={1.5} />
      {BALLS.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.6} fill="currentColor" />
      ))}
    </svg>
  )
}

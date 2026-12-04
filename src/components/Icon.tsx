// Icon set: simple stroke icons drawn inline so they inherit text color. AI-assisted (Claude); see ATTRIBUTION.md.
const PATHS: Record<string, string> = {
  check: 'M5 12.5l4.5 4.5L19 7.5',
  alert: 'M12 7v6M12 17v.5M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19z',
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  compare: 'M8 4v16M16 4v16M4 8h4M16 16h4',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  external: 'M7 17L17 7M9 7h8v8',
  setup: 'M4 7h10M18 7h2M4 17h4M12 17h8M14 4v6M8 14v6',
  cube: 'M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM12 12l8-4.5M12 12v9M12 12L4 7.5',
  reset: 'M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5',
  bearing: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8z',
}

export const ICON_NAMES = Object.keys(PATHS)

export function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}

export function Logo() {
  return (
    <svg width="34" height="34" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
      <circle cx="24" cy="24" r="20" />
      <circle cx="24" cy="24" r="8" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <circle key={a} cx={24 + 14 * Math.sin((a * Math.PI) / 180)} cy={24 - 14 * Math.cos((a * Math.PI) / 180)} r="3.2" fill="currentColor" stroke="none" />
      ))}
    </svg>
  )
}

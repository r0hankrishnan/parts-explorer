// The style guide as data (claude/style-guide.md v1). tokens.css must match this exactly; tests enforce it.
export const COLORS = {
  'color-primary': '#1F5FA8', 'color-primary-hover': '#184E8C', 'color-primary-light': '#E6EEF8',
  'color-text': '#14212B', 'color-text-muted': '#4B5B68', 'color-text-on-primary': '#FFFFFF',
  'color-border-strong': '#7B8894', 'color-border-subtle': '#D9DFE4',
  'color-bg-app': '#F3F5F7', 'color-bg-surface': '#FFFFFF', 'color-bg-sunken': '#EEF2F5',
  'color-fit': '#0B7A6B', 'color-fit-strong': '#0B6B5E', 'color-fit-light': '#E2F3F0',
  'color-conflict': '#B45309', 'color-conflict-strong': '#8A4B08', 'color-conflict-light': '#FFF1DD',
  'color-line': '#6B7A87', 'color-line-strong': '#2B3A47',
} as const;
export const SIZES = {
  'font-sans': '"IBM Plex Sans", system-ui, sans-serif', 'font-mono': '"IBM Plex Mono", ui-monospace, monospace',
  'weight-regular': '400', 'weight-medium': '500', 'weight-semibold': '600',
  'size-28': '28px', 'size-20': '20px', 'size-16': '16px', 'size-14': '14px', 'size-13': '13px', 'size-12': '12px',
  'lh-36': '36px', 'lh-28': '28px', 'lh-24': '24px', 'lh-20': '20px', 'lh-18': '18px', 'lh-16': '16px',
  'space-1': '4px', 'space-2': '8px', 'space-3': '12px', 'space-4': '16px', 'space-5': '24px', 'space-6': '32px', 'space-7': '48px',
  'control-h': '32px', 'control-h-sm': '24px', 'pill-h': '20px',
  'radius-sm': '4px', 'radius-md': '8px', 'radius-full': '999px',
  'border-w': '1px', 'border-w-emph': '2px',
  'shadow-raised': '0 2px 6px rgb(20 33 43 / 0.12)', 'shadow-drag': '0 6px 16px rgb(20 33 43 / 0.2)',
  'dur-fast': '120ms', 'dur-base': '200ms', 'dur-camera': '400ms', 'dur-pulse': '3000ms', 'ease-standard': 'cubic-bezier(0.2, 0, 0, 1)',
  'z-base': '0', 'z-sticky': '10', 'z-drag': '100', 'z-tooltip': '200',
} as const;
// Text/background pairs the UI uses, with the minimum ratio each must meet (WCAG AA: 4.5 text, 3 UI parts).
export const CONTRAST: [keyof typeof COLORS, keyof typeof COLORS, number][] = [
  ['color-text', 'color-bg-surface', 4.5], ['color-text-muted', 'color-bg-surface', 4.5], ['color-text-muted', 'color-bg-sunken', 4.5],
  ['color-text-muted', 'color-bg-app', 4.5], ['color-primary', 'color-bg-surface', 4.5], ['color-text-on-primary', 'color-primary', 4.5],
  ['color-primary', 'color-primary-light', 4.5], ['color-fit', 'color-bg-surface', 4.5], ['color-fit-strong', 'color-fit-light', 4.5],
  ['color-conflict', 'color-bg-surface', 4.5], ['color-conflict-strong', 'color-conflict-light', 4.5],
  ['color-border-strong', 'color-bg-surface', 3], ['color-line', 'color-bg-surface', 3], ['color-text-on-primary', 'color-text', 4.5],
];
export const ICONS = ['WarningAlt','Checkmark','Help','Copy','DocumentImport','Information','Reset','Ruler','Close','Launch','Draggable','ChartStepper','Compare','Add','Subtract','ChevronDown','Settings','Export'] as const;

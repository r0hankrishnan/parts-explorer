// Segmented control (style guide §8.4): radio-group pattern; arrow keys move the selection.
import { useRef, type KeyboardEvent } from 'react'

export interface SegOption<T extends string> {
  value: T
  label: string
  testid: string
}

export function Segmented<T extends string>({ label, options, value, onChange, full = false }: { label: string; options: SegOption<T>[]; value: T | null; onChange: (v: T) => void; full?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const idx = options.findIndex((o) => o.value === value)
  const onKey = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const next = options[(Math.max(0, idx) + d + options.length) % options.length]
    onChange(next.value)
    requestAnimationFrame(() => ref.current?.querySelector<HTMLButtonElement>(`[data-testid="${next.testid}"]`)?.focus())
  }
  return (
    <div className={`seg${full ? ' seg-full' : ''}`} role="radiogroup" aria-label={label} ref={ref} onKeyDown={onKey}>
      {options.map((o, i) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          tabIndex={o.value === value || (idx < 0 && i === 0) ? 0 : -1}
          data-testid={o.testid}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

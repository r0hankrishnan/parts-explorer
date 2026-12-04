// View presets (R5, style guide §12): Iso, Front, Right, Top as a segmented control; Bottom, Back, Left in an overflow.
import { useEffect, useRef, useState } from 'react'
import { type Cam } from '../state/store'
import { ChevronDown } from '../ui/icons'
import { Segmented } from './Segmented'

const MAIN: { value: Cam; label: string }[] = [
  { value: 'iso', label: 'Iso' },
  { value: 'front', label: 'Front' },
  { value: 'right', label: 'Right' },
  { value: 'top', label: 'Top' },
]
const MORE: { value: Cam; label: string }[] = [
  { value: 'bottom', label: 'Bottom' },
  { value: 'back', label: 'Back' },
  { value: 'left', label: 'Left' },
]

export function CameraPresets({ value, onChange }: { value: Cam; onChange: (c: Cam) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('pointerdown', close)
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('keydown', close)
    }
  }, [open])
  const isMore = MORE.some((m) => m.value === value)
  return (
    <div className="cam-presets" ref={ref}>
      <Segmented label="Preset views" value={isMore ? null : value} onChange={onChange} options={MAIN.map((m) => ({ ...m, testid: `cam-${m.value}` }))} />
      <div className="overflow">
        <button type="button" className={`btn btn-ghost${isMore ? ' is-on' : ''}`} aria-expanded={open} aria-haspopup="true" data-testid="cam-more" onClick={() => setOpen(!open)}>
          {isMore ? MORE.find((m) => m.value === value)!.label : 'More'}
          <ChevronDown size={16} aria-hidden="true" />
        </button>
        {open && (
          <div className="menu" role="menu">
            {MORE.map((m) => (
              <button
                key={m.value}
                type="button"
                role="menuitemradio"
                aria-checked={value === m.value}
                data-testid={`cam-${m.value}`}
                onClick={() => {
                  onChange(m.value)
                  setOpen(false)
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

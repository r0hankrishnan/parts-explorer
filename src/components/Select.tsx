// Select (style guide §8.3): native <select> for speed and accessibility, swatch dot + ChevronDown.
import { useId } from 'react'
import { MATERIALS } from '../lib/catalog'
import { ChevronDown } from '../ui/icons'

export function MaterialSelect({ label, testid, value, onChange }: { label: string; testid: string; value: string; onChange: (v: string) => void }) {
  const id = useId()
  const mat = MATERIALS.find((m) => m.name === value)
  return (
    <div className="field">
      <label className="field-label t-body" htmlFor={id}>
        {label}
      </label>
      <div className="field-box select-box">
        {/* Material swatch: catalog data (style guide §2.8) */}
        <span className="swatch" style={{ backgroundColor: mat?.color }} aria-hidden="true" />
        <select id={id} data-testid={testid} value={value} onChange={(e) => onChange(e.target.value)}>
          {MATERIALS.map((m) => (
            <option key={m.name} value={m.name}>
              {m.name}
            </option>
          ))}
        </select>
        <ChevronDown size={16} className="chev" aria-hidden="true" />
      </div>
    </div>
  )
}

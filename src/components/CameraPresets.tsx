// View presets (R5, style guide §12): all seven views in one segmented control (v1.6; there's room in the toolbar,
// so no overflow menu). Every view uses the same camera move.
import { type Cam } from '../state/store'
import { Segmented } from './Segmented'

const VIEWS: { value: Cam; label: string }[] = [
  { value: 'iso', label: 'Iso' },
  { value: 'front', label: 'Front' },
  { value: 'right', label: 'Right' },
  { value: 'top', label: 'Top' },
  { value: 'bottom', label: 'Bottom' },
  { value: 'back', label: 'Back' },
  { value: 'left', label: 'Left' },
]

export function CameraPresets({ value, onChange }: { value: Cam; onChange: (c: Cam) => void }) {
  return <Segmented label="Preset views" value={value} onChange={onChange} options={VIEWS.map((v) => ({ ...v, testid: `cam-${v.value}` }))} />
}

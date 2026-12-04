// "Hello styles" (Technical Requirements, item 2): one of everything in the team's style guide,
// rendered with the app's real CSS. AI-assisted (Claude); see ATTRIBUTION.md.
import { Checkmark as Check, Help as CircleHelp, Copy, DocumentImport as FileUp, Information as Info, Reset as RotateCcw, Ruler, WarningAlt as TriangleAlert, Close as X } from '../ui/icons'

const COLORS: [string, string, string][] = [
  ['Blue', '#1F5FA8', '--blue'], ['Blue hover', '#184E8C', '--blue-hover'], ['Blue light', '#E6EEF8', '--blue-light'],
  ['Text', '#14212B', '--text'], ['Gray text', '#4B5B68', '--text-gray'],
  ['Border strong', '#7B8894', '--border-strong'], ['Border', '#D9DFE4', '--border'],
  ['Background page', '#F3F5F7', '--bg-page'], ['Background card', '#FFFFFF', '--bg-card'], ['Background tint', '#EEF2F5', '--bg-tint'],
  ['Fits', '#0B7A6B', '--fit'], ['Fits dark', '#0B6B5E', '--fit-dark'], ['Fits light', '#E2F3F0', '--fit-light'],
  ['Conflict', '#B45309', '--conflict'], ['Conflict dark', '#8A4B08', '--conflict-dark'], ['Conflict light', '#FFF1DD', '--conflict-light'],
  ['Drawing line', '#6B7A87', '--draw'], ['Drawing line dark', '#2B3A47', '--draw-dark'],
]
const SIZES = [28, 20, 16, 14, 13, 12]
const ICONS = { TriangleAlert, Check, CircleHelp, Copy, FileUp, Info, RotateCcw, Ruler, X }

export function StyleGuide() {
  return (
    <div className="stack">
      <div>
        <h2 className="hero">Hello styles</h2>
        <p className="lede">One example of every font, color, icon and component in our style guide, drawn with the same CSS the app uses.</p>
      </div>

      <section className="panel stack">
        <h3 className="h2">Fonts</h3>
        {[['IBM Plex Sans regular', 'var(--font)', 400], ['IBM Plex Sans medium', 'var(--font)', 500], ['IBM Plex Sans semibold', 'var(--font)', 600], ['IBM Plex Mono medium', 'var(--mono)', 500]].map(([name, fam, w]) => (
          <div key={name as string}>
            <p className="note">{name}</p>
            <div className="row" style={{ alignItems: 'baseline', gap: 18 }}>
              {SIZES.map((px) => (
                <span key={px} style={{ fontFamily: fam as string, fontWeight: w as number, fontSize: `var(--fs-${px})` }}>{px} px</span>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="panel stack">
        <h3 className="h2">Colors</h3>
        <div className="swatches">
          {COLORS.map(([name, hex, v]) => (
            <div className="sw" key={v}>
              <i style={{ background: `var(${v})` }} />
              <div><b>{name}</b><br /><span className="mono">{hex}</span></div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel stack">
        <h3 className="h2">Icons (lucide-react)</h3>
        <div className="icons">
          {Object.entries(ICONS).map(([n, I]) => <span key={n}><I size={24} aria-hidden="true" />{n}</span>)}
        </div>
      </section>

      <section className="panel stack">
        <h3 className="h2">Components</h3>
        <div className="row">
          <button className="btn primary">Primary button</button>
          <button className="btn">Secondary button</button>
          <button className="btn tonal">Tonal button</button>
          <button className="btn ghost">Ghost button</button>
        </div>
        <div className="row">
          <label className="num">Housing bore <input type="number" defaultValue={28} /> mm</label>
          <span className="pill ok"><Check size={14} aria-hidden="true" /> Fits</span>
          <span className="pill bad"><TriangleAlert size={14} aria-hidden="true" /> Outer diameter 4 mm too big</span>
        </div>
      </section>
    </div>
  )
}

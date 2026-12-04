// S3 Hello styles (#styles, R2, style guide §14): one of everything in the style guide, rendered with the real CSS.
import { BearingCard } from '../components/BearingCard'
import { Button, type ButtonVariant } from '../components/Button'
import { NumberField } from '../components/NumberField'
import { Pill } from '../components/Pill'
import { Segmented } from '../components/Segmented'
import { MaterialSelect } from '../components/Select'
import { bearingById, DEFAULT_HOUSING_MATERIAL, DEFAULT_SHAFT_MATERIAL, MATERIALS, materialByName } from '../lib/catalog'
import { mountingNotes } from '../content/copy'
import { fitReasons } from '../lib/fit'
import { COLORS, ICONS, SIZES } from '../styles/tokens.manifest'
import * as Icons from '../ui/icons'

const cssVar = (name: string) => 'var(--' + name + ')'
const noop = () => {}

const TYPE: [string, string, string][] = [
  ['type-title', 't-title', 'Plex Sans 600, 28 / 36'],
  ['type-heading', 't-heading', 'Plex Sans 600, 20 / 28'],
  ['type-subheading', 't-sub', 'Plex Sans 600, 16 / 24'],
  ['type-body', 't-body', 'Plex Sans 400, 14 / 20'],
  ['type-label', 't-label', 'Plex Sans 500, 14 / 20'],
  ['type-small', 't-small', 'Plex Sans 400 / 500, 13 / 18'],
  ['type-caption', 't-caption', 'Plex Sans 500, 12 / 16'],
  ['type-num-lg', 't-num-lg', 'Plex Mono 500, 20 / 28'],
  ['type-num-md', 't-num-md', 'Plex Mono 500, 16 / 24'],
  ['type-num', 't-num', 'Plex Mono 500, 14 / 20'],
  ['type-num-sm', 't-num-sm', 'Plex Mono 500, 13 / 18'],
  ['type-num-xs', 't-num-xs', 'Plex Mono 500, 12 / 16'],
]
const STATES = ['default', 'hover', 'focus', 'pressed', 'disabled'] as const
const VARIANTS: ButtonVariant[] = ['primary', 'secondary', 'tonal', 'ghost']
const NON_COLOR = Object.entries(SIZES)

export function StyleGuide() {
  const b6001 = bearingById('6001')!
  const b6201 = bearingById('6201')!
  const b7201 = bearingById('7201AW')!
  const s28 = { shaft: 12, bore: 28, width: 10 }
  const card = (b = b6001, extra: Partial<Parameters<typeof BearingCard>[0]> = {}) => (
    <BearingCard
      bearing={b}
      fits={fitReasons(b, s28).length === 0}
      reasons={fitReasons(b, s28)}
      tried={false}
      isNew={false}
      load={null}
      notes={mountingNotes(b, materialByName(DEFAULT_SHAFT_MATERIAL), materialByName(DEFAULT_HOUSING_MATERIAL))}
      inCompare={false}
      compareFull={false}
      onTry={noop}
      onCompare={noop}
      {...extra}
    />
  )
  return (
    <div className="styles-page" data-testid="styles-page">
      <div className="compare-head">
        <a className="btn btn-ghost" href="#/" data-testid="back">
          Back to workspace
        </a>
        <h1 className="t-title">Styles</h1>
      </div>

      <section aria-label="Colors">
        <h2 className="t-heading">Color tokens</h2>
        <div className="sg-grid">
          {Object.entries(COLORS).map(([name, hex]) => (
            <div key={name} className="sg-swatch">
              <span className="sg-chip" style={{ backgroundColor: cssVar(name) }} />
              <span>
                <span className="t-num-sm">{`--${name}`}</span>
                <br />
                <span className="t-num-xs muted">{hex}</span>
              </span>
            </div>
          ))}
        </div>
        <h3 className="t-sub">Material swatches (data)</h3>
        <div className="sg-grid">
          {MATERIALS.map((m) => (
            <div key={m.name} className="sg-swatch">
              <span className="sg-chip" style={{ backgroundColor: m.color }} />
              <span>
                <span className="t-small">{m.name}</span>
                <br />
                <span className="t-num-xs muted">{m.color} (catalog data)</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Type">
        <h2 className="t-heading">Type</h2>
        <table className="sg-table">
          <tbody>
            {TYPE.map(([name, cls, spec]) => (
              <tr key={name}>
                <td className="t-num-sm muted">{`--${name}`}</td>
                <td className={cls}>{cls.startsWith('t-num') ? '110.2 g' : 'Bearing Fit Explorer'}</td>
                <td className="t-small muted">{spec}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-label="Size, space and motion tokens">
        <h2 className="t-heading">Size, spacing, shape, motion and layering tokens</h2>
        <table className="sg-table">
          <tbody>
            {NON_COLOR.map(([name, value]) => (
              <tr key={name}>
                <td className="t-num-sm">{`--${name}`}</td>
                <td className="t-num-sm muted">{value}</td>
                <td>
                  {name.startsWith('space-') && <div className="sg-space" style={{ width: parseFloat(value) }} />}
                  {name.startsWith('radius-') && <div className="sg-box" style={{ borderRadius: cssVar(name) }} />}
                  {name.startsWith('shadow-') && <div className="sg-box" style={{ boxShadow: cssVar(name) }} />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-label="Icons">
        <h2 className="t-heading">Icons (IBM Carbon, 18)</h2>
        <div className="sg-row">
          {ICONS.map((name) => {
            const I = Icons[name]
            return (
              <div key={name} className="sg-icon">
                <I size={20} aria-hidden="true" />
                <span className="t-num-xs">{name}</span>
              </div>
            )
          })}
        </div>
      </section>

      <section aria-label="Buttons">
        <h2 className="t-heading">Buttons</h2>
        <table className="sg-table">
          <tbody>
            {VARIANTS.map((v) => (
              <tr key={v}>
                <td className="t-small muted">{v}</td>
                {STATES.map((st) => (
                  <td key={st}>
                    <Button variant={v} className={st === 'default' || st === 'disabled' ? '' : `is-${st}`} disabled={st === 'disabled'} tabIndex={-1} icon={v === 'ghost' ? <Icons.Launch size={16} aria-hidden="true" /> : undefined}>
                      {st === 'default' ? (v === 'primary' ? 'Apply fix' : v === 'secondary' ? 'Try' : v === 'tonal' ? 'Add to compare' : 'View catalog page') : st}
                    </Button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-label="Fields">
        <h2 className="t-heading">Fields and controls</h2>
        <div className="sg-row">
          <NumberField label="Width" testid="sg-field" value={10} unit="mm" min={4} max={25} step={1} decimals={0} ruler onCommit={noop} />
          <NumberField label="Width (invalid)" testid="sg-field-invalid" value={10} unit="mm" min={4} max={25} step={1} decimals={0} ruler onCommit={noop} demoInvalid />
          <MaterialSelect label="Housing material" testid="sg-select" part="housing" value="Aluminum 6061" onChange={noop} />
          <Segmented label="Drawing" value="2d" onChange={noop} options={[{ value: '2d', label: '2D', testid: 'sg-2d' }, { value: '3d', label: '3D', testid: 'sg-3d' }]} />
        </div>
      </section>

      <section aria-label="Pills">
        <h2 className="t-heading">Pills</h2>
        <div className="sg-row">
          <Pill kind="fits" />
          <Pill kind="conflict" />
          <Pill kind="new" />
          <Pill kind="type">Deep groove</Pill>
        </div>
      </section>

      <section aria-label="Bearing cards">
        <h2 className="t-heading">Bearing card states</h2>
        <div className="sg-cards">
          <div>
            <p className="t-caption sg-caption">Fits (default)</p>
            {card()}
          </div>
          <div>
            <p className="t-caption sg-caption">Hover</p>
            <div className="sg-hover">{card(b6001)}</div>
          </div>
          <div>
            <p className="t-caption sg-caption">Tried / selected</p>
            {card(b6001, { tried: true })}
          </div>
          <div>
            <p className="t-caption sg-caption">Newly unlocked</p>
            {card(b7201, { fits: true, reasons: [], isNew: true })}
          </div>
          <div>
            <p className="t-caption sg-caption">Near miss</p>
            {card(b6201)}
          </div>
          <div>
            <p className="t-caption sg-caption">Dragging</p>
            {card(b6001, { dragging: true })}
          </div>
        </div>
      </section>

      <section aria-label="Drawing legend">
        <h2 className="t-heading">2D drawing legend</h2>
        <svg width={0} height={0} aria-hidden="true">
          <defs>
            <pattern id="sg-hatch" patternUnits="userSpaceOnUse" width={6} height={6} patternTransform="rotate(45)">
              <line x1={0} y1={0} x2={0} y2={6} stroke="var(--color-line)" strokeWidth={1} />
            </pattern>
            <pattern id="sg-conflict" patternUnits="userSpaceOnUse" width={6} height={6} patternTransform="rotate(-45)">
              <line x1={0} y1={0} x2={0} y2={6} stroke="var(--color-conflict)" strokeWidth={1.5} />
            </pattern>
          </defs>
        </svg>
        <div className="sg-row">
          <span className="sg-swatch">
            <svg className="sg-legend" viewBox="0 0 48 24"><rect x={2} y={2} width={44} height={20} fill="var(--color-bg-surface)" stroke="var(--color-line-strong)" strokeWidth={1.5} /></svg>
            <span className="t-small">Part outline</span>
          </span>
          <span className="sg-swatch">
            <svg className="sg-legend" viewBox="0 0 48 24"><rect x={2} y={2} width={44} height={20} fill="url(#sg-hatch)" stroke="var(--color-line-strong)" strokeWidth={1.5} /></svg>
            <span className="t-small">Section hatch 45°</span>
          </span>
          <span className="sg-swatch">
            <svg className="sg-legend" viewBox="0 0 48 24"><rect x={2} y={2} width={44} height={20} fill="var(--color-fit-light)" stroke="var(--color-fit)" strokeWidth={1.5} /></svg>
            <span className="t-small">Bearing that fits</span>
          </span>
          <span className="sg-swatch">
            <svg className="sg-legend" viewBox="0 0 48 24"><rect x={2} y={2} width={44} height={20} fill="url(#sg-conflict)" stroke="var(--color-conflict)" strokeWidth={1} /></svg>
            <span className="t-small">Conflict overlap −45°</span>
          </span>
          <span className="sg-swatch">
            <svg className="sg-legend" viewBox="0 0 48 24"><circle cx={24} cy={12} r={6} fill="var(--color-bg-surface)" stroke="var(--color-primary)" strokeWidth={2} /></svg>
            <span className="t-small">Handle</span>
          </span>
        </div>
      </section>
    </div>
  )
}

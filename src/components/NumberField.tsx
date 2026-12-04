// Number field (style guide §8.2): label above, Mono value, unit suffix, optional Ruler prefix, ± steppers.
// Typing commits on Enter or blur. Invalid input shows a one-line message and keeps the last valid value (S1.12).
import { useEffect, useId, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Add, Ruler, Subtract, WarningAlt } from '../ui/icons'
import { Tooltip } from './Tooltip'

interface Props {
  label: string
  testid: string
  value: number | null
  unit: string
  min: number
  max: number
  /** Arrow/stepper step (Shift ×5). */
  step: number
  /** Allowed decimal places. */
  decimals: number
  /** Blank is allowed and means null (Load). */
  optional?: boolean
  placeholder?: string
  ruler?: boolean
  help?: ReactNode
  onCommit: (v: number | null) => void
  /** Styles page only: render in the invalid state. */
  demoInvalid?: boolean
}

const round = (n: number, dp: number) => Math.round(n * 10 ** dp) / 10 ** dp
const show = (v: number | null) => (v === null ? '' : String(v))

export function NumberField(p: Props) {
  const id = useId()
  const [text, setText] = useState(show(p.value))
  const [error, setError] = useState<string | null>(p.demoInvalid ? `Enter a number from ${p.min} to ${p.max}` : null)
  useEffect(() => {
    setText(show(p.value))
    if (!p.demoInvalid) setError(null)
  }, [p.value, p.demoInvalid])

  const message = `Enter a number from ${p.min} to ${p.max}`
  const parse = (s: string): { ok: true; v: number | null } | { ok: false } => {
    const t = s.trim().replace('−', '-')
    if (t === '') return p.optional ? { ok: true, v: null } : { ok: false }
    if (!/^-?\d*\.?\d+$|^-?\d+\.$/.test(t)) return { ok: false }
    const n = Number(t)
    const dec = t.includes('.') ? t.split('.')[1].length : 0
    if (!Number.isFinite(n) || n < p.min || n > p.max || dec > p.decimals) return { ok: false }
    return { ok: true, v: n }
  }

  const commit = (s: string) => {
    const r = parse(s)
    if (!r.ok) {
      setError(message)
      return
    }
    setError(null)
    if (r.v !== p.value) p.onCommit(r.v)
    else setText(show(p.value))
  }

  const stepBy = (dir: 1 | -1, shift: boolean) => {
    const base = p.value ?? 0
    const v = round(Math.min(p.max, Math.max(p.min, base + dir * p.step * (shift ? 5 : 1))), p.decimals)
    setError(null)
    if (v !== p.value) p.onCommit(v)
    setText(show(v))
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') commit(text)
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      stepBy(e.key === 'ArrowUp' ? 1 : -1, e.shiftKey)
    } else if (e.key === 'Escape') {
      setText(show(p.value))
      setError(null)
    }
  }

  return (
    <div className={`field${error ? ' is-invalid' : ''}`}>
      <span className="field-label t-body">
        <label htmlFor={id}>{p.label}</label>
        {p.help}
      </span>
      <div className="field-box">
        {p.ruler && <Ruler size={16} aria-hidden="true" />}
        <input
          id={id}
          data-testid={p.testid}
          type="text"
          className={p.placeholder ? 'is-wide' : undefined}
          inputMode="decimal"
          value={text}
          placeholder={p.placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => commit(text)}
          onKeyDown={onKeyDown}
        />
        <span className="unit t-num">{p.unit}</span>
        <Tooltip text={`Decrease ${p.label.toLowerCase()}`} placement="bottom">
          <button type="button" className="btn btn-ghost btn-icon btn-sm" tabIndex={-1} aria-label={`Decrease ${p.label.toLowerCase()}`} onClick={(e) => stepBy(-1, e.shiftKey)}>
            <Subtract size={16} aria-hidden="true" />
          </button>
        </Tooltip>
        <Tooltip text={`Increase ${p.label.toLowerCase()}`} placement="bottom">
          <button type="button" className="btn btn-ghost btn-icon btn-sm" tabIndex={-1} aria-label={`Increase ${p.label.toLowerCase()}`} onClick={(e) => stepBy(1, e.shiftKey)}>
            <Add size={16} aria-hidden="true" />
          </button>
        </Tooltip>
      </div>
      {error && (
        <span className="field-error" id={`${id}-err`} role="alert">
          <WarningAlt size={16} aria-hidden="true" />
          {error}
        </span>
      )}
    </div>
  )
}

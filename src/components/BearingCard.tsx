// Bearing card (style guide §8.6): grip, ID, type, copy; dims, load rating, mass; reason/load/shoulder; mounting note; actions.
import { useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { shortType, type Bearing } from '../lib/catalog'
import { dims, grams, num } from '../lib/format'
import { bearingMass } from '../lib/weight'
import { Checkmark, Copy, Draggable, Information, Launch, WarningAlt } from '../ui/icons'
import { shoulderLine } from '../content/copy'
import { Button } from './Button'
import { Help } from './Help'
import { Pill } from './Pill'
import { Tooltip } from './Tooltip'

export interface CardProps {
  bearing: Bearing
  fits: boolean
  reasons: string[]
  tried: boolean
  isNew: boolean
  load: number | null
  inCompare: boolean
  compareFull: boolean
  dragging?: boolean
  onTry: () => void
  onCompare: () => void
  onGripDown: (e: RPointerEvent<HTMLButtonElement>) => void
}

export function BearingCard(p: CardProps) {
  const b = p.bearing
  const m = bearingMass(b)
  const [copied, setCopied] = useState<string | null>(null)
  const timer = useRef<number>()
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(b.id)
      setCopied('Copied')
    } catch {
      setCopied("Couldn't copy")
    }
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(null), 1500)
  }
  const low = p.load !== null && b.Cr < p.load
  const shoulder = shoulderLine(b)
  const cls = ['card', p.fits ? 'is-fit' : 'is-near', p.tried ? 'is-tried' : '', p.isNew && !p.tried ? 'is-new' : '', p.dragging ? 'is-dragging' : ''].filter(Boolean).join(' ')
  return (
    <article className={cls} data-testid={`card-${b.id}`} aria-label={`${b.id}, ${p.fits ? 'fits' : "doesn't fit"}`}>
      <div className="card-row card-head">
        <Tooltip text="Drag onto the drawing to try it">
          <button type="button" className="grip" data-testid={`grip-${b.id}`} aria-label={`Drag ${b.id} onto the drawing`} onPointerDown={p.onGripDown}>
            <Draggable size={16} aria-hidden="true" />
          </button>
        </Tooltip>
        <span className="card-id t-num-md">{b.id}</span>
        <Pill kind="type">{shortType(b.type)}</Pill>
        {p.isNew && <Pill kind="new" testid={`new-${b.id}`} />}
        <span className="card-head-end">
          <Tooltip text={copied ?? 'Copy ID'}>
            <button type="button" className="btn btn-ghost btn-icon btn-sm" data-testid={`copy-${b.id}`} aria-label={`Copy ${b.id}`} onClick={copy}>
              <Copy size={16} aria-hidden="true" />
            </button>
          </Tooltip>
          <span className="sr-only" role="status">{copied ?? ''}</span>
        </span>
      </div>
      <div className="card-row card-meta t-small">
        <span className="t-num-sm muted">{dims(b)}</span>
        <span>
          Load rating <span className="t-num-sm">{b.Cr} kN</span>
        </span>
        {m.estimate ? (
          <Tooltip text="Estimated from size; NSK doesn't list a mass.">
            <span className="t-num-sm" tabIndex={0}>
              {grams(m.g)} <span className="muted">(est.)</span>
            </span>
          </Tooltip>
        ) : (
          <span className="t-num-sm">{grams(m.g)}</span>
        )}
      </div>
      {!p.fits && p.reasons.length > 0 && (
        <p className="card-reason t-small-m" data-testid={`reason-${b.id}`}>
          <WarningAlt size={16} aria-hidden="true" />
          {p.reasons.join(' · ')}
        </p>
      )}
      {low && (
        <p className="card-reason t-small-m" data-testid={`load-${b.id}`}>
          <WarningAlt size={16} aria-hidden="true" />
          Rating below your load
        </p>
      )}
      {p.tried && (
        <p className="card-note t-small" data-testid={`shoulder-${b.id}`}>
          {shoulder ?? 'Shoulder sizes: see catalog page'}
          <Help term="Shoulder" />
        </p>
      )}
      <p className="card-note t-small">
        <Information size={16} aria-hidden="true" />
        Bore housing to {num(b.D)} mm · light press fit
      </p>
      <div className="card-row card-actions">
        <Button variant="secondary" testid={`try-${b.id}`} onClick={p.onTry} aria-label={`Try ${b.id}`}>
          Try
        </Button>
        <a className="btn btn-ghost" data-testid={`link-${b.id}`} href={b.link} target="_blank" rel="noopener noreferrer">
          {b.linkKind === 'series' ? 'View series page' : 'View catalog page'}
          <Launch size={16} aria-hidden="true" />
        </a>
        <Help term="Buy" />
        {p.compareFull && !p.inCompare ? (
          <Tooltip text="Compare holds 3. Remove one first.">
            <Button variant="tonal" size="sm" testid={`cmp-${b.id}`} aria-disabled="true" onClick={() => {}}>
              Add to compare
            </Button>
          </Tooltip>
        ) : (
          <Button variant="tonal" size="sm" testid={`cmp-${b.id}`} aria-pressed={p.inCompare} onClick={p.onCompare} icon={p.inCompare ? <Checkmark size={16} aria-hidden="true" /> : undefined}>
            Add to compare
          </Button>
        )}
      </div>
    </article>
  )
}

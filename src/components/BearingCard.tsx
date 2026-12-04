// Bearing card (style guide §8.6): click to choose (D13), ID, type, notes (Information tooltip), copy; dims, load rating, mass; reason/load; actions.
import { useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { shortType, type Bearing } from '../lib/catalog'
import { dims, grams, num } from '../lib/format'
import { bearingMass } from '../lib/weight'
import { Compare as CompareIcon, Copy, Information, Launch, WarningAlt } from '../ui/icons'
import { GLOSSARY } from '../content/glossary'
import { shoulderLine } from '../content/copy'
import { Button } from './Button'
import { Pill } from './Pill'
import { Tooltip } from './Tooltip'

export interface CardProps {
  bearing: Bearing
  fits: boolean
  reasons: string[]
  tried: boolean
  isNew: boolean
  load: number | null
  /** Mounting notes for the current shaft and housing materials (D18); the first sizes the housing bore. */
  notes: string[]
  inCompare: boolean
  compareFull: boolean
  dragging?: boolean
  onTry: () => void
  onCompare: () => void
  /** Press on the card body: may become a drag onto the drawing (R4). */
  onDragStart?: (e: RPointerEvent<HTMLElement>) => void
  /** True if the last press became a drag (then the click doesn't choose). */
  wasDrag?: () => boolean
  /** Hover (mouse) or focus on Try: preview the bearing in the drawing (D11). */
  onPreview?: (on: boolean) => void
}

/** Letter suffixes (7001AW, 7300BW) are NSK's own designations; plain numbers (6001) are ISO series names every maker uses. */
const nskOnly = (id: string) => /[A-Z]/i.test(id)

const onControl = (t: EventTarget) => t instanceof Element && !!t.closest('button, a, input, select')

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
    <article
      className={cls}
      data-testid={`card-${b.id}`}
      aria-label={`${b.id}, ${p.fits ? 'fits' : "doesn't fit"}${p.tried ? ', chosen' : ''}`}
      aria-current={p.tried || undefined}
      onPointerEnter={(e) => e.pointerType === 'mouse' && p.onPreview?.(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && p.onPreview?.(false)}
      onPointerDown={(e) => !onControl(e.target) && p.onDragStart?.(e)}
      onClick={(e) => {
        // Clicking anywhere on the card chooses it (D13); its own buttons and links keep their meaning.
        if (onControl(e.target) || p.wasDrag?.() || p.tried) return
        p.onTry()
      }}
    >
      <div className="card-row card-head">
        <span className="card-id t-num-md">{b.id}</span>
        <Pill kind="type">{shortType(b.type)}</Pill>
        {p.isNew && (
          <Tooltip text="Fits since your last change">
            <span className="tip-focus">
              <Pill kind="new" testid={`new-${b.id}`} />
              <span className="sr-only">, fits since your last change</span>
            </span>
          </Tooltip>
        )}
        <span className="card-head-end">
          <Tooltip
            text={
              <>
                {p.notes.map((n) => (
                  <span className="tip-line" key={n}>
                    {n}
                  </span>
                ))}
                <span className="tip-line">
                  Load rating {b.Cr} kN{m.estimate ? '; mass estimated from size' : ''}
                </span>
                {p.tried && (
                  <span className="tip-line" data-testid={`shoulder-${b.id}`}>
                    {shoulder ?? 'Shoulder sizes: see catalog page'}
                  </span>
                )}
                <span className="tip-line">{GLOSSARY.Buy}</span>
              </>
            }
          >
            <button type="button" className="btn btn-ghost btn-icon btn-sm" data-testid={`info-${b.id}`} aria-label={`Mounting and buying notes for ${b.id}`}>
              <Information size={16} aria-hidden="true" />
            </button>
          </Tooltip>
          <Tooltip text={copied ?? (nskOnly(b.id) ? 'Copy NSK ID' : 'Copy ID')}>
            <button type="button" className="btn btn-ghost btn-icon btn-sm" data-testid={`copy-${b.id}`} aria-label={`Copy ${b.id}`} onClick={copy}>
              <Copy size={16} aria-hidden="true" />
            </button>
          </Tooltip>
          <span className="sr-only" role="status">{copied ?? ''}</span>
        </span>
      </div>
      <div className="card-row card-meta t-small">
        <span className="t-num-sm muted">{dims(b)}</span>
        <Tooltip text="Load rating">
          <span className="t-num-sm">
            <span className="sr-only">Load rating </span>
            {b.Cr} kN
          </span>
        </Tooltip>
        {m.estimate ? (
          <Tooltip text="Estimated from size; NSK doesn't list a mass.">
            <span className="t-num-sm">
              <span className="sr-only">Mass </span>
              {grams(m.g)} <span className="muted">(est.)</span>
              <span className="sr-only">, estimated from size</span>
            </span>
          </Tooltip>
        ) : (
          <span className="t-num-sm">
            <span className="sr-only">Mass </span>
            {grams(m.g)}
          </span>
        )}
      </div>
      {!p.fits && p.reasons.length > 0 && (
        <p className="card-reason t-small-m" data-testid={`reason-${b.id}`}>
          <WarningAlt size={16} aria-hidden="true" />
          <span className="reason-lines">
            {p.reasons.map((r) => (
              <span key={r}>{r}</span>
            ))}
          </span>
        </p>
      )}
      {low && (
        <p className="card-reason t-small-m" data-testid={`load-${b.id}`}>
          <WarningAlt size={16} aria-hidden="true" />
          Rated {b.Cr} kN, below your {num(p.load!)} kN load
        </p>
      )}
      <div className="card-row card-actions">
        <Button variant="secondary" testid={`try-${b.id}`} onClick={p.onTry} aria-label={`Try ${b.id}`} onFocus={() => p.onPreview?.(true)} onBlur={() => p.onPreview?.(false)}>
          Try
        </Button>
        <a className="btn btn-ghost" data-testid={`link-${b.id}`} href={b.link} target="_blank" rel="noopener noreferrer">
          {b.linkKind === 'series' ? 'View series page' : 'View catalog page'}
          <Launch size={16} aria-hidden="true" />
        </a>
        <span className="card-actions-end">
          {p.compareFull && !p.inCompare ? (
            <Tooltip text="Compare holds 3. Remove one first.">
              <Button variant="tonal" size="sm" iconOnly testid={`cmp-${b.id}`} aria-label={`Add ${b.id} to compare`} aria-disabled="true" onClick={() => {}} icon={<CompareIcon size={16} aria-hidden="true" />} />
            </Tooltip>
          ) : (
            <Tooltip text={p.inCompare ? 'Remove from compare' : 'Add to compare'}>
              <Button
                variant="tonal"
                size="sm"
                iconOnly
                testid={`cmp-${b.id}`}
                aria-label={`Add ${b.id} to compare`}
                aria-pressed={p.inCompare}
                onClick={p.onCompare}
                icon={<CompareIcon size={16} aria-hidden="true" />}
              />
            </Tooltip>
          )}
        </span>
      </div>
    </article>
  )
}

// Top-bar CAD import and export (D15, style guide §8.13). Import reads a SolidWorks equations file or a
// parameters CSV, shows what it will change, then applies; Export downloads the current dimensions.
import { useEffect, useRef, useState, type DragEvent, type ReactNode } from 'react'
import { cadFileName, fileKind, IMPORT_ERRORS, parseCad, planImport, skippedLine, toCsv, toDxf, toEquations, unreadableError, type CadSpace, type ImportPlan } from '../lib/cad'
import { num } from '../lib/format'
import { DocumentImport, Export } from '../ui/icons'
import { Banner } from './Banner'
import { Button } from './Button'
import { Tooltip } from './Tooltip'

/**
 * Popover anchored under a top-bar button; Esc or a click outside closes it. On open, focus moves to its first
 * control; Esc returns focus to the button (screen readers and keyboard). Up/Down move between menu items.
 */
function usePopover() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const items = () => [...(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"], .cad-pop button') ?? [])]
    items()[0]?.focus()
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent) {
        if (e.key === 'Escape') {
          setOpen(false)
          ref.current?.querySelector<HTMLElement>('[aria-expanded]')?.focus()
        } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && ref.current?.querySelector('[role="menu"]')) {
          e.preventDefault()
          const list = items()
          const i = list.indexOf(document.activeElement as HTMLElement)
          list[(i + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length]?.focus()
        }
        return
      }
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('pointerdown', close)
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('keydown', close)
    }
  }, [open])
  return { open, setOpen, ref }
}

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

export function CadExport({ space }: { space: CadSpace }) {
  const pop = usePopover()
  const item = (testid: string, label: ReactNode, run: () => void) => (
    <button
      type="button"
      role="menuitem"
      data-testid={testid}
      onClick={() => {
        run()
        pop.setOpen(false)
      }}
    >
      {label}
    </button>
  )
  return (
    <div className="overflow" ref={pop.ref}>
      <Tooltip placement="bottom" text="Download these dimensions for your CAD model" disabled={pop.open}>
        <Button variant="ghost" testid="nav-export" aria-haspopup="menu" aria-expanded={pop.open} icon={<Export size={16} aria-hidden="true" />} onClick={() => pop.setOpen(!pop.open)}>
          Export
        </Button>
      </Tooltip>
      {pop.open && (
        <div className="menu menu-end" role="menu" aria-label="Export to CAD" data-testid="export-menu">
          {item('export-txt', 'SolidWorks equations (.txt)', () => download(cadFileName(space, 'txt'), toEquations(space), 'text/plain'))}
          {item('export-csv', 'Parameters for Fusion or Onshape (.csv)', () => download(cadFileName(space, 'csv'), toCsv(space), 'text/csv'))}
          {item('export-dxf', '2D section sketch (.dxf)', () => download(cadFileName(space, 'dxf'), toDxf(space), 'application/dxf'))}
        </div>
      )}
    </div>
  )
}

export function CadImport({ current, onApply }: { current: { shaft: number; bore: number; width: number }; onApply: (p: ImportPlan, file: string) => void }) {
  const pop = usePopover()
  const input = useRef<HTMLInputElement>(null)
  const [plan, setPlan] = useState<ImportPlan | null>(null)
  const [file, setFile] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [over, setOver] = useState(false)
  const reset = () => {
    setPlan(null)
    setError(null)
  }
  const read = async (f: File | undefined) => {
    if (!f) return
    reset()
    setFile(f.name)
    try {
      const bytes = new Uint8Array(await f.arrayBuffer())
      const kind = fileKind(f.name, bytes)
      if (kind !== 'text') return setError(IMPORT_ERRORS[kind])
      const r = parseCad(new TextDecoder().decode(bytes))
      const p = planImport(r, current)
      if (p) setPlan(p)
      else setError(r.problems.length ? unreadableError(r.problems) : IMPORT_ERRORS.nothing)
    } catch {
      setError("Couldn't read that file.")
    }
  }
  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    void read(e.dataTransfer.files[0])
  }
  return (
    <div className="overflow" ref={pop.ref}>
      <Tooltip placement="bottom" text="Set the shaft, bore and width from a CAD file" disabled={pop.open}>
        <Button
          variant="ghost"
          testid="nav-import"
          aria-haspopup="dialog"
          aria-expanded={pop.open}
          icon={<DocumentImport size={16} aria-hidden="true" />}
          onClick={() => {
            reset()
            pop.setOpen(!pop.open)
          }}
        >
          Import
        </Button>
      </Tooltip>
      {pop.open && (
        <div className="cad-pop" role="dialog" aria-label="Import from CAD" data-testid="import-panel">
          <h3 className="t-sub">Import from CAD</h3>
          <div
            className={`drop-zone${over ? ' is-over' : ''}`}
            onDragOver={(e) => {
              e.preventDefault()
              setOver(true)
            }}
            onDragLeave={() => setOver(false)}
            onDrop={onDrop}
          >
            <p className="t-small muted">Drop a SolidWorks equations file (.txt) or a parameters file (.csv)</p>
            <Button variant="secondary" size="sm" testid="import-choose" onClick={() => input.current?.click()}>
              Choose file
            </Button>
            <input
              ref={input}
              type="file"
              accept=".txt,.csv,.xlsx,.xls,text/plain,text/csv"
              hidden
              data-testid="import-file"
              onChange={(e) => {
                void read(e.target.files?.[0])
                e.target.value = ''
              }}
            />
          </div>
          <p className="sr-only" aria-live="polite">
            {plan ? `Found shaft ${num(plan.shaft)} mm, bore ${num(plan.bore)} mm, width ${num(plan.width)} mm${plan.bearingId ? `, bearing ${plan.bearingId}` : ''}. ${plan.notes.join('. ')}` : ''}
          </p>
          {error && (
            <p className="t-small card-reason" role="alert" data-testid="import-error">
              {error}
            </p>
          )}
          {plan && (
            <>
              <dl className="fix-rows t-num" data-testid="import-summary">
                <dt className="t-body">Shaft</dt>
                <dd>{num(plan.shaft)} mm</dd>
                <dt className="t-body">Bore</dt>
                <dd>{num(plan.bore)} mm</dd>
                <dt className="t-body">Width</dt>
                <dd>{num(plan.width)} mm</dd>
                {plan.bearingId && (
                  <>
                    <dt className="t-body">Bearing</dt>
                    <dd>{plan.bearingId}</dd>
                  </>
                )}
              </dl>
              {plan.skipped.map((s, i) => (
                <Banner key={`skip-${i}`} kind="warning" testid="import-skipped">
                  {skippedLine(s)}
                </Banner>
              ))}
              {plan.notes.map((n) => (
                <p key={n} className="t-small muted">
                  {n}
                </p>
              ))}
              <div className="fix-actions">
                <Button
                  variant="primary"
                  testid="import-apply"
                  onClick={() => {
                    onApply(plan, file)
                    pop.setOpen(false)
                  }}
                >
                  Apply
                </Button>
                <Button variant="ghost" testid="import-cancel" onClick={() => pop.setOpen(false)}>
                  Cancel
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

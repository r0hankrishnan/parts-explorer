// App shell: hash routes (#/, #compare, #styles), top bar, footer. Unknown hashes go to #/.
import { useCallback, useEffect, useState } from 'react'
import { Workspace } from './pages/Workspace'
import { Compare } from './pages/Compare'
import { StyleGuide } from './pages/StyleGuide'
import { useStore } from './state/useStore'
import { DisplayContext } from './state/displayContext'
import { loadDisplay, saveDisplay, type Display } from './styles/display'
import { DebugOverlay } from './debug/DebugOverlay'
import { Banner } from './components/Banner'
import { Button } from './components/Button'
import { Tooltip } from './components/Tooltip'
import { Compare as CompareIcon, Reset, Settings } from './ui/icons'

type Route = 'workspace' | 'compare' | 'styles'
const readRoute = (): Route => {
  const h = location.hash.replace(/^#\/?/, '')
  if (h === 'compare') return 'compare'
  if (h === 'styles') return 'styles'
  if (h !== '') history.replaceState(null, '', '#/')
  return 'workspace'
}

export default function App() {
  const { state, dispatch, corrupt, dismissCorrupt } = useStore()
  const [confirmReset, setConfirmReset] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const closeSettings = useCallback(() => {
    setSettingsOpen(false)
    requestAnimationFrame(() => document.querySelector<HTMLElement>('[data-testid="nav-settings"]')?.focus())
  }, [])
  const [route, setRoute] = useState<Route>(readRoute)
  const [display, setDisplayState] = useState<Display>(loadDisplay)
  const setDisplay = (d: Display) => {
    setDisplayState(d)
    saveDisplay(d)
  }
  useEffect(() => {
    const on = () => {
      setRoute(readRoute())
      window.scrollTo(0, 0)
    }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])

  return (
    <DisplayContext.Provider value={{ display, setDisplay }}>
      <header className="topbar">
        <a href="#/" className="t-title app-title" data-testid="app-title">
          Bearing Fit Explorer
        </a>
        <div className="topbar-actions">
          <a className="btn btn-ghost" href="#compare" data-testid="nav-compare" aria-label={`Compare, ${state.compare.length} of 3`}>
            <CompareIcon size={16} aria-hidden="true" />
            Compare
            <span className="badge" aria-hidden="true">{state.compare.length}</span>
          </a>
          <Tooltip
            placement="bottom"
            align="end"
            text={
              settingsOpen ? (
                'Close drawing settings and show the bearing list'
              ) : (
                <>
                  <span className="tip-title">Drawing settings</span>
                  Change how the 2D and 3D drawings look. Opens in place of the bearing list.
                </>
              )
            }
          >
            <Button
              variant="ghost"
              className="settings-toggle"
              iconOnly={!settingsOpen}
              testid="nav-settings"
              aria-label="Drawing settings"
              aria-pressed={settingsOpen}
              icon={<Settings size={20} aria-hidden="true" />}
              onClick={() => {
                setSettingsOpen(!settingsOpen)
                if (route !== 'workspace') location.hash = '#/'
              }}
            >
              Editing drawing
            </Button>
          </Tooltip>
          {confirmReset ? (
            <span className="confirm t-body" role="group" aria-label="Reset workspace?">
              Reset workspace?
              <Button variant="primary" size="sm" testid="reset-confirm" onClick={() => { dispatch({ type: 'reset' }); setConfirmReset(false); location.hash = '#/' }}>
                Reset
              </Button>
              <Button variant="ghost" size="sm" testid="reset-cancel" onClick={() => setConfirmReset(false)}>
                Cancel
              </Button>
            </span>
          ) : (
            <Tooltip text="Reset workspace" placement="bottom">
              <Button variant="ghost" testid="reset" icon={<Reset size={16} aria-hidden="true" />} onClick={() => setConfirmReset(true)}>
                Reset
              </Button>
            </Tooltip>
          )}
        </div>
      </header>
      {corrupt && (
        <Banner testid="banner-corrupt" onClose={dismissCorrupt}>
          Couldn't restore your last session. Started fresh.
        </Banner>
      )}
      <main>
        {route === 'workspace' && <Workspace s={state} dispatch={dispatch} settingsOpen={settingsOpen} onCloseSettings={closeSettings} />}
        {route === 'compare' && <Compare s={state} dispatch={dispatch} />}
        {route === 'styles' && <StyleGuide />}
      </main>
      <footer className="footer">
        <span>{route === 'styles' ? 'Size check only. Confirm load, speed and fits in the NSK catalog.' : ''}</span>
        <a href="#styles">Styles</a>
      </footer>
      <DebugOverlay />
    </DisplayContext.Provider>
  )
}

// App shell: hash routes (#/, #compare, #styles), top bar, footer. Unknown hashes go to #/.
import { useEffect, useState } from 'react'
import { Workspace } from './pages/Workspace'
import { Compare } from './pages/Compare'
import { StyleGuide } from './pages/StyleGuide'
import { useStore } from './state/useStore'
import { DisplayContext } from './state/displayContext'
import { loadDisplay, saveDisplay, type Display } from './styles/display'
import { DebugOverlay } from './debug/DebugOverlay'

type Route = 'workspace' | 'compare' | 'styles'
const readRoute = (): Route => {
  const h = location.hash.replace(/^#\/?/, '')
  if (h === 'compare') return 'compare'
  if (h === 'styles') return 'styles'
  if (h !== '') history.replaceState(null, '', '#/')
  return 'workspace'
}

export default function App() {
  const { state, dispatch } = useStore()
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
      </header>
      <main>
        {route === 'workspace' && <Workspace s={state} dispatch={dispatch} />}
        {route === 'compare' && <Compare />}
        {route === 'styles' && <StyleGuide />}
      </main>
      <footer className="footer">
        <span data-testid="disclaimer">Size check only. Confirm load, speed and fits in the NSK catalog.</span>
        <a href="#styles">Styles</a>
      </footer>
      <DebugOverlay />
    </DisplayContext.Provider>
  )
}

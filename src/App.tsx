// App shell: header, tab navigation (hash routes), and the four screens.
// AI-assisted (Claude); see ATTRIBUTION.md.
import { useEffect, useState } from 'react'
import { Icon, Logo } from './components/Icon'
import { Compare } from './pages/Compare'
import { Explore } from './pages/Explore'
import { Setup } from './pages/Setup'
import { StyleGuide } from './pages/StyleGuide'
import { useAppState } from './state'

const ROUTES = ['setup', 'explore', 'compare', 'styles'] as const
type Route = (typeof ROUTES)[number]
const readRoute = (): Route => {
  const h = location.hash.replace('#', '') as Route
  return ROUTES.includes(h) ? h : 'explore'
}

export default function App() {
  const [s, dispatch] = useAppState()
  const [route, setRoute] = useState<Route>(readRoute)
  useEffect(() => {
    const on = () => {
      setRoute(readRoute())
      window.scrollTo(0, 0)
    }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])

  const tab = (r: Route, label: string, icon: string, count?: number) => (
    <a href={`#${r}`} aria-current={route === r ? 'page' : undefined}>
      <Icon name={icon} size={16} /> {label}
      {count ? <span className="count">{count}</span> : null}
    </a>
  )

  return (
    <>
      <header className="top">
        <div className="brand">
          <Logo />
          <div>
            <h1>Bearing Fit Explorer</h1>
            <p>Shape the housing, then try bearings in place.</p>
          </div>
        </div>
        <nav className="tabs" aria-label="Screens">
          {tab('setup', 'Setup', 'setup')}
          {tab('explore', 'Explore', 'cube')}
          {tab('compare', 'Compare', 'compare', s.compare.length)}
        </nav>
      </header>
      <main className="page">
        {route === 'setup' && <Setup s={s} dispatch={dispatch} />}
        {route === 'explore' && <Explore s={s} dispatch={dispatch} />}
        {route === 'compare' && <Compare s={s} dispatch={dispatch} />}
        {route === 'styles' && <StyleGuide />}
      </main>
      <footer>
        <span>Educational prototype. Catalog values are approximate. Geometric fit only: not a tolerance, bearing-life or safety check.</span>
        <span>
          <a href="#styles">Style guide</a> · <button className="btn small" style={{ minHeight: 0, padding: '2px 8px' }} onClick={() => dispatch({ type: 'reset' })}><Icon name="reset" size={14} /> Reset joint</button>
        </span>
      </footer>
    </>
  )
}
